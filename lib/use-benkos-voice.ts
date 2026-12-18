'use client';
import {useRef,useEffect,useState} from 'react';

export function useBenkosVoice(onNotice:(s:string)=>void){
 const [speaking,setSpeaking]=useState(false);
 const [generating,setGenerating]=useState(false);
 const [mode,setMode]=useState<'browser'|'configured'|'voicestudio'>('browser');
 const [mouth,setMouth]=useState({open:0,round:0});
 const token=useRef(0),frame=useRef(0),timer=useRef(0),audioRef=useRef<AudioBufferSourceNode|null>(null),context=useRef<AudioContext|null>(null),abort=useRef<AbortController|null>(null),configured=useRef<boolean|null>(null);
 function cancelPendingRequest(){const pending=abort.current;abort.current=null;if(!pending)return;try{pending.abort('cancelled')}catch{}}
 useEffect(()=>{fetch('/api/voice',{cache:'no-store'}).then(r=>r.json()).then((v:any)=>{configured.current=v.configured===true;if(configured.current)setMode('configured')}).catch(()=>{});
 return ()=>{token.current++;cancelPendingRequest();if(frame.current)cancelAnimationFrame(frame.current);if(timer.current)window.clearTimeout(timer.current);if('speechSynthesis'in window)window.speechSynthesis.cancel();try{audioRef.current?.stop();}catch{}context.current?.close().catch(()=>{})}
 },[]);
 function stop(){
  token.current++;cancelPendingRequest();
  cancelAnimationFrame(frame.current);window.clearTimeout(timer.current);
  try{audioRef.current?.stop()}catch{}audioRef.current=null;
  if('speechSynthesis'in window)window.speechSynthesis.cancel();
  setSpeaking(false);setGenerating(false);setMouth({open:0,round:0});
 }
 function finish(id:number){if(id!==token.current)return;cancelAnimationFrame(frame.current);window.clearTimeout(timer.current);setSpeaking(false);setGenerating(false);setMouth({open:0,round:0})}
 function browserSpeak(text:string,id:number){
  if(id!==token.current)return;setMode('browser');
  if(!('speechSynthesis'in window)){onNotice('Tu navegador no permite leer en voz alta.');finish(id);return}
  const utter=new SpeechSynthesisUtterance(text);utter.lang='es-CO';utter.rate=.97;utter.pitch=1.14;utter.volume=1;
  const voices=window.speechSynthesis.getVoices().filter(v=>v.lang.toLowerCase().startsWith('es'));
  const score=(v:SpeechSynthesisVoice)=>{let n=v.lang.toLowerCase()==='es-co'?45:v.lang.toLowerCase()==='es-us'||v.lang.toLowerCase()==='es-mx'?18:5; if(/natural|neural|google|premium|enhanced/i.test(v.name))n+=30;if(/male|masculino|jorge|diego|andres|andrés|carlos|pablo|alvaro|álvaro|raul|raúl/i.test(v.name)&&!/female/i.test(v.name))n+=15;return n};
  const best=voices.sort((a,b)=>score(b)-score(a))[0];if(best){utter.voice=best;utter.lang=best.lang;}
  let boundary=-1,lastBoundary=0,start=0;
  utter.onboundary=e=>{boundary=e.charIndex;lastBoundary=performance.now()};
  utter.onstart=()=>{if(id!==token.current)return;setGenerating(false);setSpeaking(true);start=performance.now();
   let last=0;
   function animate(ts:number){
    if(id!==token.current)return;
    if(ts-last>45){last=ts;const elapsed=ts-start;const index=Math.min(text.length-1,boundary>=0?boundary+Math.floor((ts-lastBoundary)/67):Math.floor(elapsed/67));const letter=(text[index]||' ').toLowerCase();
     const phase=(elapsed%145)/145;const base=/[aoáó]/.test(letter)?0.85:/[eéií]/.test(letter)?0.5:/[uú]/.test(letter)?0.55:/[mbp]/.test(letter)?0.08:/[\s.,!?¡¿:;]/.test(letter)?0:0.35;
     setMouth({open:Math.min(1,base*(.65+.35*Math.sin(phase*Math.PI))),round:/[ouóú]/.test(letter)?1:0});}
    frame.current=requestAnimationFrame(animate);
   }frame.current=requestAnimationFrame(animate);
  };
  utter.onend=()=>finish(id);utter.onerror=()=>{if(id===token.current)onNotice('No se pudo reproducir la voz del navegador.');finish(id)};
  window.speechSynthesis.speak(utter);
  timer.current=window.setTimeout(()=>finish(id),Math.max(15000,text.length*150));
 }
 async function primeAudio(){
  const Audio=window.AudioContext||(window as Window & {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;
  if(!Audio)return;
  try{
   if(!context.current||context.current.state==='closed')context.current=new Audio();
   if(context.current.state==='suspended')await context.current.resume();
  }catch{}
 }
 async function speak(original:string,ticket?:string){
  stop();const id=token.current;const text=original.replace(/🌿/g,'').trim();
  if(!text)return;
  if(configured.current===false){browserSpeak(text,id);return;}
  setGenerating(true);
  try{
   // Resume audio during the user's gesture, before waiting for server synthesis.
   const C=window.AudioContext||(window as any).webkitAudioContext;
   if(!C)throw new Error('Web Audio unavailable');
   const ctx=context.current||new C();context.current=ctx;
   if(ctx.state==='suspended')await ctx.resume();
   if(id!==token.current)return;
   const controller=new AbortController();abort.current=controller;
   const r=await fetch('/api/voice',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:original,ticket}),signal:controller.signal});
   if(r.status===504){
    if(id===token.current){
     onNotice('Benkos tardó demasiado en preparar la voz. Usando la voz del navegador.');
     browserSpeak(text,id);
    }
    return;
   }
   if(!r.ok||r.headers.get('X-Voice-Provider')!=='voicestudio')throw new Error('TTS unavailable');
   const decoded=await ctx.decodeAudioData(await r.arrayBuffer());if(id!==token.current)return;
   const source=ctx.createBufferSource();source.buffer=decoded;const analyser=ctx.createAnalyser();analyser.fftSize=256;source.connect(analyser);analyser.connect(ctx.destination);audioRef.current=source;setMode('voicestudio');setGenerating(false);setSpeaking(true);
   const values=new Float32Array(analyser.fftSize);let smooth=0,last=0;
   function animate(t:number){if(id!==token.current)return;if(t-last>35){last=t;analyser.getFloatTimeDomainData(values);let energy=0;for(const sample of values)energy+=sample*sample;const rms=Math.sqrt(energy/values.length);const target=Math.min(1,Math.max(0,(rms-.012)*7.5));smooth=.38*smooth+.62*target;setMouth({open:smooth,round:0})}frame.current=requestAnimationFrame(animate)}
   source.onended=()=>{source.disconnect();analyser.disconnect();if(id===token.current){audioRef.current=null;finish(id)}};source.start();frame.current=requestAnimationFrame(animate);
  }catch(error){if(id!==token.current||((error instanceof DOMException)&&error.name==='AbortError'))return;onNotice('VoiceStudio no está disponible; usando la voz del navegador.');browserSpeak(text,id)}
 }
 return {speaking,generating,mode,mouth,speak,stop,primeAudio};
}


