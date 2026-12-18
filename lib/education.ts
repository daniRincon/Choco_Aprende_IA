export const topics = [
 {id:'nature', title:'Naturaleza', subtitle:'Explora nuestra biodiversidad', icon:'🌿', color:'#DCF3DE', prompt:'¿Qué animales viven en la selva del Chocó?', keywords:/animal|selva|bosque|naturaleza|biodiversidad|rana|jaguar|tucan|tucán/, answer:'¡El Chocó está lleno de vida! En sus bosques viven jaguares, ranas, tucanes y muchas otras especies. Los árboles les brindan alimento y refugio. ¿Qué podemos hacer para proteger sus hogares?'},
 {id:'culture', title:'Cultura y tradición', subtitle:'Descubre nuestras raíces', icon:'🥁', color:'#FFF0C9', prompt:'¿Qué es la chirimía chocoana?', keywords:/chirim[ií]a|m[uú]sica|danza|tradici[oó]n|cultura|abozao|tambor|instrumento/, answer:'La chirimía chocoana es una expresión musical muy querida en nuestro departamento. Combina instrumentos como clarinete, bombo, redoblante y platillos. Con ella se acompañan celebraciones, bailes y encuentros comunitarios. ¡Imagina cómo suenan juntos!'},
 {id:'math', title:'Matemáticas', subtitle:'Aprende con retos y juegos', icon:'🧮', color:'#E2EAFD', prompt:'¡Dame un reto de matemáticas!', keywords:/matem[aá]tica|sumar|suma|resta|multiplic|n[uú]mero|peces|divisi[oó]n/, answer:'¡Vamos a contar peces del Atrato! Si ves 5 peces y llegan 3 más, tendrás 8 peces. El reto de hoy: si ves 7 y llegan 4 más, ¿cuántos peces hay?'},
 {id:'history', title:'Historia y territorio', subtitle:'Viaja por el Chocó', icon:'🗺️', color:'#F2E4FB', prompt:'¿Qué sabes del río Atrato?', keywords:/atrato|r[ií]o|quibd[oó]|choc[oó]|territorio|historia|municipio|san juan/, answer:'El río Atrato atraviesa gran parte del Chocó y es fundamental para muchas comunidades. Por sus aguas se transportan personas y alimentos, y también es hogar de numerosas especies. Quibdó está a orillas del Atrato. ¡Cuidar el agua es cuidar nuestro territorio!'},
 {id:'tech', title:'Ciencia y tecnología', subtitle:'Inventa y experimenta', icon:'🚀', color:'#FCE6D7', prompt:'¿Cómo funciona un robot?', keywords:/robot|tecnolog[ií]a|program|ciencia|experimento|computador/, answer:'Un robot puede seguir instrucciones gracias a un programa. Sus sensores le ayudan a conocer el mundo y sus motores le permiten moverse. ¡Puedes imaginar un robot que ayude a recoger residuos sin dañar el bosque!'},
 {id:'stories', title:'Cuentos del Pacífico', subtitle:'Viaja con tu imaginación', icon:'📖', color:'#DDF1F5', prompt:'Cuéntame un cuento de la selva', keywords:/cuento|relato|leyenda|f[aá]bula|historia de/, answer:'Te cuento una historia inventada: Lía, una pequeña rana, encontró basura junto al río. Llamó a sus amigos y, con la ayuda de sus familias, limpiaron la orilla. El río volvió a ser un lugar hermoso para todos. ¿Qué aprendió Lía sobre trabajar en equipo?'}
];
export const quizzes = [
 {id:'q1',topic:'nature',question:'¿Qué ayuda a conservar la selva del Chocó?',options:['Cuidar los árboles','Arrojar basura al río','Atrapar animales silvestres'],correct:0, explanation:'¡Exacto! Los árboles son hogar y alimento para muchas especies.'},
 {id:'q2',topic:'culture',question:'¿Cuál es un instrumento de la chirimía chocoana?',options:['Arpa','Clarinete','Guitarra eléctrica'],correct:1, explanation:'¡Muy bien! El clarinete suele llevar la melodía en la chirimía.'},
 {id:'q3',topic:'math',question:'En el río hay 7 peces y llegan 4 más. ¿Cuántos hay?',options:['9','10','11'],correct:2, explanation:'¡Lo lograste! 7 + 4 = 11.'},
 {id:'q4',topic:'history',question:'¿A orillas de qué río está Quibdó?',options:['Atrato','Amazonas','Magdalena'],correct:0, explanation:'¡Sí! Quibdó está a orillas del río Atrato.'},
 {id:'q5',topic:'tech',question:'¿Qué le permite a un robot detectar obstáculos?',options:['Una mochila','Un sensor','Una cuchara'],correct:1, explanation:'¡Correcto! Los sensores ayudan a los robots a percibir su entorno.'},
 {id:'q6',topic:'stories',question:'En el cuento de Lía, ¿qué ayudó a limpiar la orilla?',options:['Esperar sin hacer nada','Trabajar en equipo','Esconder la basura'],correct:1, explanation:'¡Así es! Juntos podemos cuidar nuestro territorio.'}
];
export function blocked(input:string) {
 if (/\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b|\+?\d[\d\s-]{7,}\d|mi (direcci[oó]n|tel[eé]fono|contrase[nñ]a|nombre completo)|vivo en|me llamo|mi escuela/i.test(input)) return 'Por seguridad, no compartas nombres, teléfonos, direcciones ni datos privados. Podemos aprender sin saber quién eres.';
 if (/matar|arma[s]?\b|suicid|sexo|porn|droga|violaci|abuso|me golpe|maltrat|hacerme da[nñ]o|me quieren hacer da[nñ]o/i.test(input)) return 'Si algo te preocupa o no te sientes seguro, busca ayuda de una persona adulta de confianza. Aquí podemos aprender sobre ciencias, cultura y naturaleza.';
 return null;
}
// Agencia de Renovación del Territorio: municipios de Chocó.
// UPME: Estudio de la cadena del mercurio en Colombia, tomo II.
export const condotoFacts = {
 location: 'Condoto es un municipio del Chocó, en la subregión del San Juan, junto al río Condoto.',
 river: 'El río Condoto desemboca en el río San Juan. El municipio de Condoto está a orillas del río que lleva su mismo nombre.',
 platinum: 'Condoto se conoce como la capital del platino por su historia minera. En el municipio se han extraído platino y oro.',
};

export const quickQuestions = [
 {question:'¿Dónde queda Condoto?', answer:condotoFacts.location},
 {question:'¿Por qué Condoto es conocido por el platino?', answer:condotoFacts.platinum},
 {question:'¿A dónde llega el río Condoto?', answer:condotoFacts.river},
 {question:'¿Qué significa Condoto?', answer:'Según la Agencia de Renovación del Territorio, el nombre Condoto viene de una lengua indígena y se interpreta como «río turbio».'},
 {question:'¿Qué animales visitan Utría?', keywords:/utr[ií]a|ballenas?|manglares?/i, answer:'A la ensenada de Utría llegan ballenas jorobadas para tener y criar a sus crías. En sus manglares también encuentran refugio peces y crustáceos.'},
 {question:'¿Qué sabes del río Atrato?', answer:topics[3].answer},
 {question:'¿Qué es la chirimía?', answer:topics[1].answer},
 {question:'¡Dame un reto de matemáticas!', answer:topics[2].answer},
];

export function localAnswer(input:string) {
 const safety=blocked(input); if(safety)return safety;
 const normalized=input.toLocaleLowerCase('es').normalize('NFD').replace(/[^a-z0-9 ]/g,'').trim();
 const quickAnswer=quickQuestions.find(({question,keywords})=>question.toLocaleLowerCase('es').normalize('NFD').replace(/[^a-z0-9 ]/g,'').trim()===normalized||(!/\bcondoto\b/i.test(input)&&keywords?.test(input)));
 if(quickAnswer)return quickAnswer.answer;
 if (/^\s*(hola|buenas|hey|saludos)[!.\s]*$/i.test(input)) return '¡Hola, explorador! Soy Benkos. ¿Quieres descubrir la selva, la música, los ríos o hacer un reto matemático?';
 if (/^\s*11\s*$/.test(input))return '¡Excelente! 7 + 4 = 11 peces. ¡Vamos por otro reto!';
 const arithmetic=input.match(/^\s*(?:cu[aá]nto es\s+)?(\d{1,4})\s*([+×*−-])\s*(\d{1,4})\s*\??\s*$/i);
 if(arithmetic){const a=Number(arithmetic[1]),b=Number(arithmetic[3]),op=arithmetic[2];return '¡Lo resolvemos juntos! '+a+' '+op+' '+b+' = '+(op==='+'?a+b:op==='-'||op==='−'?a-b:a*b)+'.';}
 if(/\bcondoto\b/i.test(input)){
  if(/platino|miner[ií]a|\boro\b/i.test(input))return condotoFacts.platinum;
  if(/r[ií]o|desemboca/i.test(input))return condotoFacts.river;
  if(/d[oó]nde|ubic|qu[eé] es|cu[eé]ntame|^condoto[?!.\s]*$/i.test(input))return condotoFacts.location;
  return 'Todavía no tengo ese dato verificado sobre Condoto. Podemos consultarlo con tu docente.';
 }
 const match=topics.find(t=>t.prompt===input)||[topics[5],...topics.slice(0,5)].find(t=>t.keywords.test(input.toLowerCase()));
 return match?.answer || 'Todavía estoy aprendiendo. En esta demostración solo conozco algunos temas del Chocó. Prueba preguntarme por el río Atrato, la chirimía, los animales de la selva o las matemáticas.';
}
