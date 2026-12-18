import {topics} from './education';

const SYSTEM_PROMPT=`Eres Benkos, tutor educativo del Choco para una demostracion supervisada por un docente. Responde en espanol claro, amable y breve (maximo 70 palabras). Solo trata temas escolares, cultura, territorio y tradiciones afrocolombianas del Choco. No pidas ni repitas nombres, edades, ubicaciones, contactos, contrasenas u otros datos personales. No des instrucciones peligrosas, medicas o legales. Si la pregunta no es apropiada o no sabes la respuesta, indica que el docente puede ayudar. No inventes datos culturales. Material educativo base: ${topics.map(t=>t.answer).join('\n')}`;

export async function requestChatCompletion(message:string,key:string,baseUrl:string,model:string,provider:'meta'|'deepseek'|'openrouter'){
 const focus='Tu aula está en Condoto, Chocó, Colombia. Responde preguntas abiertas sobre Condoto y todos los municipios del Chocó. Prioriza ejemplos de Condoto cuando sean relevantes. No inventes cifras, fechas ni fuentes. Condoto pertenece a la subregión del San Juan, está a orillas del río Condoto y tiene una historia minera ligada al platino y al oro.';
 const options=provider==='meta'
  ?{max_completion_tokens:512,reasoning_effort:'minimal'}
  :provider==='openrouter'
  ?{max_tokens:320,reasoning:{enabled:false},provider:{data_collection:'deny'}}
  :{max_tokens:220,temperature:.3};
 const headers:Record<string,string>={Authorization:'Bearer '+key,'Content-Type':'application/json'};
 if(provider==='openrouter')headers['X-Title']='Choco Aprende IA';
 const response=await fetch(baseUrl.replace(/\/+$/,'')+'/chat/completions',{
  method:'POST',headers,
  body:JSON.stringify({model,messages:[{role:'system',content: SYSTEM_PROMPT+' '+focus+' Usa hasta dos frases cortas, sin Markdown ni emojis.'},{role:'user',content:message}],...options,stream:false}),
  signal:AbortSignal.timeout(20000)
 });
 if(!response.ok)throw new Error('Chat provider unavailable');
 const data=await response.json() as {choices?:{message?:{content?:string}}[]};
 const answer=data.choices?.[0]?.message?.content?.trim();
 if(!answer)throw new Error('Empty chat response');
 if(answer.length<=450)return answer;
 const limit=answer.lastIndexOf(' ',449);
 return answer.slice(0,limit>300?limit:449).trimEnd()+'…';
}
