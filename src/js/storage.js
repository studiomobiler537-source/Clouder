const keyFor=userId=>`clouder_chats_${userId||"guest"}`;
export function readChats(userId){
 try{const value=JSON.parse(localStorage.getItem(keyFor(userId))||"[]");return Array.isArray(value)?value:[];}
 catch{return [];}
}
export function writeChats(userId,chats){
 try{localStorage.setItem(keyFor(userId),JSON.stringify(chats.slice(0,60)));return true;}
 catch{return false;}
}
export function createChat(){
 return {id:crypto.randomUUID(),title:"Nova conversa",messages:[],insults:0,paused:false,updatedAt:Date.now()};
}
