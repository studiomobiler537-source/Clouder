const abusiveTerms=["porra","merda","caralho","buceta","fdp","filho da puta","idiota","burro","retardado","fuck","shit","bitch","asshole"];
export function containsAbuse(value){
 const normalized=` ${value.toLocaleLowerCase("pt-BR").normalize("NFD").replace(/\p{Diacritic}/gu,"").replace(/[^\p{L}\p{N}]+/gu," ")} `;
 return abusiveTerms.some(term=>normalized.includes(` ${term.normalize("NFD").replace(/\p{Diacritic}/gu,"")} `));
}
export async function requestReply(messages,signal){
 const response=await fetch(new URL("../../api/chat",import.meta.url),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages}),signal});
 let data={};try{data=await response.json();}catch{}
 if(!response.ok)throw new Error(data.error||`Não foi possível responder (HTTP ${response.status}).`);
 if(typeof data.reply!=="string"||!data.reply.trim())throw new Error("A IA retornou uma resposta vazia.");
 return data.reply;
}
