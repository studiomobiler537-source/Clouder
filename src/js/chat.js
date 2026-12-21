const abusiveTerms=["porra","merda","caralho","buceta","fdp","filho da puta","idiota","burro","retardado","fuck","shit","bitch","asshole"];
export function containsAbuse(value){
 const text=value.toLocaleLowerCase("pt-BR");
 return abusiveTerms.some(term=>new RegExp(`(^|[^\\p{L}])${term.replace(/[.*+?^${}()|[\\]\\\\]/g,"\\\\$&")}([^\\p{L}]|$)`,"iu").test(text));
}
export async function requestReply(messages,signal){
 const response=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages}),signal});
 let data={};try{data=await response.json();}catch{}
 if(!response.ok)throw new Error(data.error||`Não foi possível responder (HTTP ${response.status}).`);
 if(typeof data.reply!=="string"||!data.reply.trim())throw new Error("A IA retornou uma resposta vazia.");
 return data.reply;
}
