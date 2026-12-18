// Server-only adapter, deliberately not wired into the children's chat.
// Only use after verifying legal/provider terms, child privacy and input/output moderation.
import {topics} from './education';
export async function requestReviewedGroq(message:string, approvedModel:string, key:string){
 if(!key||!approvedModel)throw new Error('Missing server-side configuration');
 const response=await fetch('https://api.groq.com/openai/v1/chat/completions',{
 method:'POST', headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
 body:JSON.stringify({model:approvedModel,messages:[{role:'system',content:'Eres Benkos, tutor escolar del Chocó. Responde en español, máximo 70 palabras, solo temas escolares. No solicites datos personales, no inventes saberes locales. Si no sabes, dilo. Base de conocimiento: '+topics.map(t=>t.answer).join('\n')},{role:'user',content:message}],max_tokens:200,temperature:0.3}),
 signal:AbortSignal.timeout(10000)});
 if(!response.ok)throw new Error('Provider unavailable');
 const data=(await response.json()) as {choices?:{message?:{content?:string}}[]}; const answer=data.choices?.[0]?.message?.content;
 if(typeof answer!=='string'||!answer.trim())throw new Error('Empty provider answer');
 return answer;
}
