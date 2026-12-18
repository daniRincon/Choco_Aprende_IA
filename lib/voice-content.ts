import { topics, quizzes, localAnswer, blocked, condotoFacts, quickQuestions } from './education';

export const greeting = '¡Hola, explorador! Soy Benkos. 🌿 Hoy podemos descubrir los secretos del Chocó, aprender algo nuevo o jugar. ¿Qué te gustaría explorar?';
export const voiceIntro = '¡Hola! Ahora puedes escuchar mis respuestas.';
export const voiceTest = '¡Hola, explorador! Soy Benkos. Ven, vamos a descubrir juntos las maravillas de nuestro Chocó.';
export const allowedNarration = new Set([
 greeting, voiceIntro, voiceTest, ...topics.map(t=>t.answer), ...quizzes.map(q=>q.explanation),
 ...Object.values(condotoFacts), localAnswer('fiestas de Condoto'),
 ...quickQuestions.map(({answer})=>answer),
 localAnswer('hola'),localAnswer('11'),localAnswer('pregunta desconocida'),
 blocked('mi teléfono'),blocked('droga')
].filter((x):x is string=>typeof x==='string'));

export function isSafeNarration(text:string) {
 return allowedNarration.has(text) || /^¡Lo resolvemos juntos! \d{1,4} [+×*−-] \d{1,4} = -?\d{1,8}\.$/.test(text)
}
