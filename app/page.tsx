'use client';
import React,{useState,useEffect,useRef} from 'react';
import {Home,MessageCircle,BookOpen,Trophy,ShieldCheck,Volume2,VolumeX,Mic,MicOff,Send,Star,Sparkles,Leaf,CheckCircle2,X,ChevronRight,RotateCcw,Headphones,Menu} from 'lucide-react';
import {topics,quizzes,localAnswer,blocked,quickQuestions} from '@/lib/education';
type Msg={role:'benkos'|'you';text:string};
import {greeting,voiceIntro,voiceTest} from '@/lib/voice-content';
import {useBenkosVoice} from '@/lib/use-benkos-voice';
export default function Page(){
 const [tab,setTab]=useState('home'),[messages,setMessages]=useState<Msg[]>([{role:'benkos',text:greeting}]),[input,setInput]=useState(''),[loading,setLoading]=useState(false),[sound,setSound]=useState(true),[listening,setListening]=useState(false),[notice,setNotice]=useState(''),[privacy,setPrivacy]=useState(false),[voiceConsent,setVoiceConsent]=useState(false),[done,setDone]=useState<string[]>([]),[quiz,setQuiz]=useState<string|null>(null),[chosen,setChosen]=useState<number|null>(null),[ready,setReady]=useState(false);
 const voice=useBenkosVoice(setNotice);
 const [chatNotice,setChatNotice]=useState('');
 const narrationTickets=useRef(new Map<string,string>());
 const soundEnabled=useRef(true);
 const {speaking,generating,mouth}=voice;
 const chatEnd=useRef<HTMLDivElement>(null), chatBox=useRef<HTMLDivElement>(null), field=useRef<HTMLInputElement>(null),recognition=useRef<any>(null),pending=useRef(false);
 const current=quizzes.find(q=>q.id===quiz);
 useEffect(()=>{try{const p=JSON.parse(localStorage.getItem('choco-missions')||'[]');if(Array.isArray(p))setDone(p.filter(x=>quizzes.some(q=>q.id===x)));}catch{}setReady(true)},[]);
 useEffect(()=>{if(ready)try{localStorage.setItem('choco-missions',JSON.stringify(done))}catch{}},[done,ready]);
 useEffect(()=>{if(chatBox.current)chatBox.current.scrollTop=chatBox.current.scrollHeight},[messages,loading]);
 function speak(text:string,force=false){if(force||soundEnabled.current)void voice.speak(text,narrationTickets.current.get(text));}
 function toggleSound(){
  soundEnabled.current=!soundEnabled.current;
  setSound(soundEnabled.current);
  if(soundEnabled.current)speak(voiceIntro,true);
  else voice.stop();
 }
 function go(dest:string){setTab(dest);if(dest==='chat')setTimeout(()=>field.current?.focus(),60);if(dest==='home')window.scrollTo({top:0,behavior:'smooth'});}
 async function send(text=input,quickAnswer?:string){
  const message=text.trim().slice(0,350);
  if(!message||pending.current)return;
  if(soundEnabled.current){voice.stop();void voice.primeAudio();}
  pending.current=true;
  setInput('');
  setChatNotice('');
  setNotice('');
  setTab('chat');
  const safety=blocked(message);
  setMessages(m=>[...m,{role:'you',text:safety?'[Mensaje protegido]':message}]);
  setLoading(true);
  let answer=safety||quickAnswer||localAnswer(message);
  try{
   if(!safety&&!quickAnswer){
    const res=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message})});
    if(!res.ok)setChatNotice('No se pudo obtener una respuesta de la IA. Benkos usó contenido educativo local.');
    if(res.ok){
     const data=await res.json() as {mode?:string;answer?:string;ticket?:string;fallback?:boolean};
     if((data.mode==='demo'||data.mode==='deepseek-supervised'||data.mode==='meta-supervised'||data.mode==='openrouter-supervised')&&typeof data.answer==='string'){
      answer=data.answer;
      if(data.fallback)setChatNotice('La IA en línea no respondió. Benkos usó contenido educativo local.');
      if(data.ticket)narrationTickets.current.set(answer,data.ticket);
     }
    }
   }
  }catch{
   setChatNotice('Sin conexión al servidor. Benkos usó contenido educativo local.');
  }finally{
   setMessages(m=>[...m,{role:'benkos',text:answer}]);
   setLoading(false);
   pending.current=false;
   speak(answer);
  }
 }
 function beginListening(){if(listening){recognition.current?.stop();return;}if(!voiceConsent){setPrivacy(true);return;}const SR=(window as any).SpeechRecognition||(window as any).webkitSpeechRecognition;if(!SR){setNotice('Este navegador no admite el micrófono. Puedes escribir tu pregunta.');return;}const sr=new SR();recognition.current=sr;sr.lang='es-CO';sr.interimResults=false;sr.maxAlternatives=1;sr.onstart=()=>{setListening(true);setNotice('Escuchando⬦ habla con calma.')};sr.onresult=(e:any)=>{const words=String(e.results[0][0].transcript).slice(0,350);setInput(words);setNotice('Revisa lo que se entendió y pulsa enviar.');field.current?.focus()};sr.onerror=()=>setNotice('No pudimos usar el micrófono. Revisa los permisos o escribe tu pregunta.');sr.onend=()=>setListening(false);try{sr.start()}catch{setNotice('No fue posible iniciar el micrófono.');}}
 function startQuiz(id:string){setQuiz(id);setChosen(null);setTab('activities')}
 function choose(i:number){if(!current||chosen!==null)return;setChosen(i);if(i===current.correct){setDone(d=>d.includes(current.id)?d:[...d,current.id]);speak(current.explanation)}}
 const nav=[['home','Inicio',Home],['chat','Benkos',MessageCircle],['activities','Actividades',BookOpen],['progress','Mis logros',Trophy]] as const;
 return <div className="app">
 <aside className="sidebar"><button className="brand" onClick={()=>go('home')}><div className="logo"><Leaf size={25}/></div><span>Chocó<strong>Aprende <em>IA</em></strong></span></button><div className="nav-label">TU AVENTURA</div><nav>{nav.map(([id,label,Icon])=><button key={id} className={tab===id?'active':''} onClick={()=>go(id)}><Icon size={21}/>{label}</button>)}</nav><div className="side-bottom"><div className="territory"><span aria-hidden="true">🌿</span><strong>De nuestro territorio,<br/>para el mundo.</strong></div><button className="safety" onClick={()=>setPrivacy(true)}><ShieldCheck size={19}/> Espacio seguro</button></div></aside>
 <div className="content"><header><button className="mobile-brand brand" onClick={()=>go('home')}><div className="logo"><Leaf size={22}/></div><span>Chocó<strong>Aprende <em>IA</em></strong></span></button><div className="desktop-heading">¡Hola, explorador! <span aria-hidden="true">👋🏾</span></div><div className="header-actions"><button title={sound?'Silenciar':'Activar voz'} aria-label={sound?'Silenciar':'Activar voz'} className="icon-btn" onClick={toggleSound}>{sound?<Volume2/>:<VolumeX/>}</button><button className="points" onClick={()=>go('progress')}><Star size={20} fill="#f5b934" color="#c48715"/><strong>{done.length*10}</strong><span>estrellas</span></button></div></header>
 <main>
 {tab==='home'||tab==='chat'?<>
 <div className="intro"><div><div className="eyebrow"><span aria-hidden="true">✦</span> APRENDE A TU RITMO</div><h1>{tab==='home'?'¡Descubre el Chocó con Benkos!':'Conversa con Benkos'}</h1><p>Explora, juega y aprende sobre nuestro territorio.</p></div><span className="demo"><span/> Modo demostración</span></div>
 <div className="main-grid"><section className="hero"><div className="hero-top"><div className="tag"><Sparkles size={15}/> TU GUÍA DE AVENTURA</div><span className="hero-state"><span/> {generating?'Preparando voz':speaking?'Hablando':listening?'Escuchando':loading?'Pensando':'Listo para aprender'}</span></div><div className="landscape"><div className="sun"/><div className="hill h1"/><div className="hill h2"/><div className="hill h3"/><div className="river"/><div className="tree t1">🌿</div><div className="tree t2">🌿</div><div className="tree t3">🌿</div></div><div className={'character '+(speaking?'talking':'')}><div className="shadow"/><div className="avatar-art"><img src="/benkos.webp" alt="Benkos, niño afrocolombiano explorador" draggable={false}/><span className="avatar-mouth" aria-hidden="true" style={{opacity:mouth.open>.045?1:0,transform:'translate(-50%,-50%) rotate(-11deg) scale('+(1-mouth.round*.35)+','+(.12+mouth.open*.88)+')'}}><i/><b/></span></div></div><div className="hero-bottom"><div><h2>Benkos</h2><p>Tu compañero de aprendizaje</p><span className="voice-mode">{voice.mode==='voicestudio'?'Voz VoiceStudio':voice.mode==='configured'?'VoiceStudio · por verificar':'Voz del navegador · juvenil'}</span></div><button className="voice-btn" onClick={()=>speaking||generating?voice.stop():speak(messages.filter(m=>m.role==='benkos').at(-1)?.text||greeting,true)} aria-label={speaking||generating?'Detener a Benkos':'Escuchar a Benkos'}>{speaking||generating?<VolumeX size={23}/>:<Volume2 size={23}/>}</button></div></section>
 <section className="chat"><div className="chat-head"><div className="bot-icon"><img src="/benkos.webp" alt=""/></div><div><h3>Habla con Benkos</h3><small>Explora Condoto y el Chocó</small></div><button className="icon-btn voice-test" title="Probar voz juvenil" aria-label="Probar voz juvenil" onClick={()=>speak(voiceTest,true)}><Headphones size={18}/></button><button className="icon-btn reset" title="Borrar conversación" onClick={()=>{setMessages([{role:'benkos',text:greeting}]);setInput('');setNotice('');voice.stop()}}><RotateCcw size={18}/></button></div><div className="chat-scroll" ref={chatBox} aria-live="polite">{messages.map((m,i)=><div key={i} className={'message '+m.role}>{m.role==='benkos'&&<span className="msg-name">Benkos</span>}<div>{m.text}</div></div>)}{loading&&<div className="message benkos"><div>⏳ Pensando...</div></div>}<div ref={chatEnd}/></div><div className="suggestions" aria-label="Preguntas rápidas">{quickQuestions.map(({question,answer})=><button key={question} onClick={()=>send(question,answer)} disabled={loading}>{question}</button>)}</div>{chatNotice&&<div className="notice" role="status">{chatNotice}</div>}{notice&&<div className="notice" role="status">{notice}</div>}<form className="chat-form" onSubmit={e=>{e.preventDefault();send()}}><button type="button" className={'mic '+(listening?'recording':'')} aria-label={listening?'Detener micrófono':'Usar micrófono'} onClick={beginListening}>{listening?<MicOff size={22}/>:<Mic size={22}/>}</button><input ref={field} value={input} onChange={e=>setInput(e.target.value)} maxLength={350} placeholder="Escribe tu pregunta..." aria-label="Tu pregunta"/><button type="submit" className="send" disabled={!input.trim()||loading} aria-label="Enviar pregunta"><Send size={21}/></button></form><div className="chat-foot"><ShieldCheck size={14}/> No compartas datos personales.</div></section></div>
 <div className="section-head"><div><h2>¿Qué vamos a aprender hoy?</h2><p>Elige un mundo y empieza tu aventura.</p></div><button className="text-btn" onClick={()=>go('activities')}>Ver actividades <ChevronRight size={18}/></button></div><div className="topic-grid">{topics.map(t=><button key={t.id} className="topic" onClick={()=>send(t.prompt)}><span className="topic-icon" style={{background:t.color}}>{t.icon}</span><span><strong>{t.title}</strong><small>{t.subtitle}</small></span><ChevronRight size={18}/></button>)}</div>
 </>:tab==='activities'?<><div className="intro"><div><div className="eyebrow">S TU AVENTURA</div><h1>Misiones de aprendizaje</h1><p>¡Gana 10 estrellas por cada misión que completes!</p></div><div className="demo">{done.length} / {quizzes.length} completadas</div></div>{current?<section className="quiz-panel"><button className="text-btn" onClick={()=>{setQuiz(null);setChosen(null)}}>⬹ Todas las misiones</button><div className="quiz-emoji">{topics.find(t=>t.id===current.topic)?.icon}</div><h2>{current.question}</h2><div className="quiz-options">{current.options.map((o,i)=><button key={o} disabled={chosen!==null} className={chosen!==null?(i===current.correct?'correct':i===chosen?'wrong':''):''} onClick={()=>choose(i)}>{o}{chosen!==null&&i===current.correct&&<CheckCircle2/>}</button>)}</div>{chosen!==null&&<div className="quiz-feedback">{chosen===current.correct?current.explanation:'¡Buen intento! La respuesta correcta es '+current.options[current.correct]+'.'}<div><button className="primary" onClick={()=>{setQuiz(null);setChosen(null)}}>Ver más misiones</button>{chosen!==current.correct&&<button className="secondary" onClick={()=>setChosen(null)}>Volver a intentar</button>}</div></div>}</section>:<div className="mission-grid">{quizzes.map(q=>{const t=topics.find(t=>t.id===q.topic)!;return <button key={q.id} className="mission" onClick={()=>startQuiz(q.id)}><span className="topic-icon" style={{background:t.color}}>{t.icon}</span><h3>{t.title}</h3><p>{q.question}</p><span className="mission-reward">{done.includes(q.id)?'\u2713 Completada':'⭐ 10 estrellas'}</span><span className="primary"> {done.includes(q.id)?'Practicar otra vez':'Empezar reto'} </span></button>})}</div>}</>:<><div className="intro"><div><div className="eyebrow">S TU PROGRESO</div><h1>¡Cada paso cuenta!</h1><p>Descubre todo lo que has aprendido.</p></div></div><div className="progress-banner"><div className="big-trophy">x </div><div><h2>Explorador del Chocó</h2><p>{done.length} de {quizzes.length} misiones completas · {done.length*10} estrellas</p><div className="progress-track"><div style={{width:done.length/quizzes.length*100+'%'}}/></div></div></div><div className="section-head"><h2>Mis insignias</h2></div><div className="mission-grid">{quizzes.map(q=>{const t=topics.find(t=>t.id===q.topic)!;return <button key={q.id} className={'badge-card '+(done.includes(q.id)?'earned':'locked')} onClick={()=>startQuiz(q.id)}><span>{t.icon}</span><h3>{t.title}</h3><small>{done.includes(q.id)?'¡Conseguida!':'Completa el reto para desbloquear'}</small></button>})}</div><button className="secondary" onClick={()=>{if(confirm('¿Borrar las estrellas y misiones guardadas en este dispositivo?'))setDone([])}}>Reiniciar progreso local</button></>}
 <footer><span>Hecho para aprender y valorar nuestras raíces.</span><button onClick={()=>setPrivacy(true)}><ShieldCheck size={15}/> Privacidad y seguridad</button></footer>
 </main></div>
 <nav className="bottom-nav">{nav.map(([id,label,Icon])=><button key={id} className={tab===id?'active':''} onClick={()=>go(id)}><Icon size={22}/><span>{label}</span></button>)}</nav>
 {privacy&&<div className="modal-overlay" onClick={()=>setPrivacy(false)}><section className="modal" role="dialog" aria-modal="true" aria-label="Privacidad y seguridad" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setPrivacy(false)} aria-label="Cerrar"><X/></button><div className="modal-symbol"><ShieldCheck size={35}/></div><h2>Aprendamos de forma segura</h2><p>Esta es una demostración con contenido predefinido, no una conversación con IA conectada. No pide cuentas ni guarda conversaciones. Las estrellas se guardan solo en este dispositivo.</p><p>La síntesis de voz de VoiceStudio solo recibe textos educativos aprobados cuando se configura un servidor. Hasta entonces, se utiliza la voz disponible en el dispositivo.</p><p>El reconocimiento de voz del navegador puede procesar audio mediante su proveedor. Pide permiso y compañía a una persona adulta antes de usarlo. No digas información privada.</p><label className="consent"><input type="checkbox" checked={voiceConsent} onChange={e=>setVoiceConsent(e.target.checked)}/> Tengo autorización de una persona adulta para probar el micrófono.</label><button className="primary" onClick={()=>setPrivacy(false)}>Entendido</button><small>La demostración requiere revisión docente, cultural y de seguridad antes de utilizarse con niños.</small></section></div>}
 </div>
}


