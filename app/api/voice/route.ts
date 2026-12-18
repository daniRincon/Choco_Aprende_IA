import {NextRequest,NextResponse} from 'next/server';
import {isSafeNarration} from '@/lib/voice-content';
import {verifyNarrationTicket} from '@/lib/narration-ticket';

export const dynamic='force-dynamic';
export const maxDuration=190;
const audioCache=new Map<string,Buffer>();
const AUDIO_CACHE_LIMIT=24;
function config(){
 const base=process.env.VOICESTUDIO_URL?.trim().replace(/\/+$/,'');
 const key=process.env.VOICESTUDIO_API_KEY?.trim()||'';
 const model=process.env.VOICESTUDIO_MODEL?.trim();
 const voice=process.env.VOICESTUDIO_VOICE_ID?.trim();
 const stepsRaw=Number(process.env.VOICESTUDIO_NUM_STEPS||8);
 const steps=Number.isFinite(stepsRaw)?Math.max(4,Math.min(32,Math.round(stepsRaw))):8;
 if(!base||!model||!voice)return null;
 try {const parsed=new URL(base); if(parsed.username||parsed.password||parsed.search||parsed.hash)return null;
 const local=['127.0.0.1','localhost','[::1]'].includes(parsed.hostname);
 if(parsed.protocol!=='https:' && !(parsed.protocol==='http:'&&local))return null;
 if(local&&process.env.VERCEL==='1')return null;
 if(!local&&!key)return null;
 } catch{return null}
 const timeoutRaw=Number(process.env.VOICESTUDIO_TIMEOUT_MS?.trim()||2000);
 const timeoutMs=Number.isFinite(timeoutRaw)?Math.max(2000,Math.min(180000,Math.round(timeoutRaw))):2000;
 return {base,key,model,voice,steps,timeoutMs};
}
export async function GET(){
 return NextResponse.json({configured:!!config(),mode:config()?'voicestudio-configured':'browser'},{headers:{'Cache-Control':'no-store'}});
}
export async function POST(req:NextRequest){
 const cfg=config();
 if(!cfg)return NextResponse.json({error:'VoiceStudio no esta configurado.'},{status:503});
 const deadline=AbortSignal.timeout(cfg.timeoutMs);
 try {
 const {text,ticket}=(await req.json()) as {text?:unknown;ticket?:unknown};
 if(typeof text!=='string'||text.length>450||(!isSafeNarration(text)&&!verifyNarrationTicket(text,ticket)))return NextResponse.json({error:'Solo se pueden narrar respuestas educativas aprobadas.'},{status:400});
 const cacheKey=JSON.stringify([cfg.model,cfg.voice,cfg.steps,text]);
 const cached=audioCache.get(cacheKey);
 if(cached)return new Response(new Uint8Array(cached),{headers:{'Content-Type':'audio/wav','Cache-Control':'no-store','X-Voice-Provider':'voicestudio','X-Voice-Cache':'hit','X-Voice-Steps':String(cfg.steps),'X-Lip-Sync-Mode':'energy-rms'}});
 const form=new FormData();
 form.append('text',text.replace(/[\u{1F300}-\u{1FAFF}]/gu,''));
 form.append('language','es-CO');
 form.append('profile_id',cfg.voice);
 form.append('engine',cfg.model);
 form.append('num_step',String(cfg.steps));
 form.append('max_chunk_chars','450');
 form.append('speed','.98');
 form.append('wav_bits','16');
 form.append('stream','false');
 const response=await fetch(cfg.base+'/generate',{
  method:'POST',headers:{...(cfg.key?{Authorization:'Bearer '+cfg.key}:{})},body:form,
  signal:AbortSignal.any([req.signal,deadline])
 });
 if(!response.ok||!response.headers.get('content-type')?.toLowerCase().startsWith('audio/'))return NextResponse.json({error:'El motor de voz no esta disponible.'},{status:502});
 const audio=await response.arrayBuffer();
 if(audio.byteLength<44||audio.byteLength>12_000_000)return NextResponse.json({error:'Audio no valido.'},{status:502});
 const signature=new TextDecoder().decode(new Uint8Array(audio,0,4));
 if(signature!=='RIFF')return NextResponse.json({error:'Formato de audio inesperado.'},{status:502});
 const audioBuffer=Buffer.from(audio);
 audioCache.set(cacheKey,audioBuffer);
 if(audioCache.size>AUDIO_CACHE_LIMIT){const first=audioCache.keys().next().value;if(first)audioCache.delete(first)}
 return new Response(new Uint8Array(audioBuffer),{headers:{'Content-Type':'audio/wav','Cache-Control':'no-store','X-Voice-Provider':'voicestudio','X-Voice-Cache':'miss','X-Voice-Steps':String(cfg.steps),'X-Lip-Sync-Mode':'energy-rms'}});
 }catch{
  if(deadline.aborted)return NextResponse.json({error:'VoiceStudio tardó demasiado.'},{status:504});
  return NextResponse.json({error:'No fue posible obtener audio.'},{status:502});
 }
}
