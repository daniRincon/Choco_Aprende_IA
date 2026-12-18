import {NextRequest,NextResponse} from 'next/server';
import {blocked,localAnswer} from '@/lib/education';
import {requestChatCompletion} from '@/lib/deepseek-adapter';
import {issueNarrationTicket} from '@/lib/narration-ticket';
export const dynamic='force-dynamic';
export const maxDuration=25;
function chatConfig(){
 const routerKey=process.env.OPENROUTER_API_KEY?.trim();
 if(routerKey&&process.env.OPENROUTER_ENABLED==='true'){
  return {key:routerKey,baseUrl:'https://openrouter.ai/api/v1',model:'openrouter/free',provider:'openrouter' as const};
 }
 const metaKey=process.env.META_API_KEY?.trim();
 if(metaKey)return {key:metaKey,baseUrl:'https://api.meta.ai/v1',model:process.env.META_MODEL?.trim()||'muse-spark-1.3',provider:'meta' as const};
 const key=process.env.DEEPSEEK_API_KEY?.trim();
 const baseUrl=process.env.DEEPSEEK_BASE_URL?.trim()||'https://api.deepseek.com';
 const model=process.env.DEEPSEEK_MODEL?.trim()||'deepseek-flash';
 const enabled=process.env.DEEPSEEK_ENABLED?.trim().toLowerCase()==='true';
 return enabled&&key?{key,baseUrl,model,provider:'deepseek' as const}:null;
}
export async function GET(){
 const cfg=chatConfig();
 return NextResponse.json({mode:cfg?`${cfg.provider}-supervised`:'demo',provider:cfg?.provider??'local',ready:!!cfg},{headers:{'Cache-Control':'no-store'}});
}
export async function POST(req:NextRequest){
 try{
  const {message}=(await req.json()) as {message?:unknown};
  if(typeof message!=='string'||!message.trim()||message.length>350)return NextResponse.json({error:'Escribe una pregunta de maximo 350 caracteres.'},{status:400});
  const safety=blocked(message); if(safety)return NextResponse.json({answer:safety,mode:'demo'});
  const cfg=chatConfig();
  if(cfg){
   try{
    const answer=await requestChatCompletion(message,cfg.key,cfg.baseUrl,cfg.model,cfg.provider);
    if(!blocked(answer))return NextResponse.json({answer,ticket:issueNarrationTicket(answer),mode:`${cfg.provider}-supervised`,provider:cfg.provider});
   }catch{}
  }
  return NextResponse.json({answer:localAnswer(message),mode:'demo',provider:'local',fallback:!!cfg});
 }catch{return NextResponse.json({error:'No se pudo procesar la pregunta.'},{status:400});}
}
