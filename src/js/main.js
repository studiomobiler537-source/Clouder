import {initializeApp} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {getAuth,GoogleAuthProvider,signInWithPopup,onAuthStateChanged,signOut} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {renderIcons,makeIcon} from "./icons.js";
import {readChats,writeChats,createChat} from "./storage.js";
import {containsAbuse,requestReply} from "./chat.js";

const $=id=>document.getElementById(id);
const state={user:null,chats:[],currentId:null,busy:false,recognition:null,code:"",controller:null};
renderIcons();
const config=window.CLOUDER_FIREBASE_CONFIG||{};
let auth=null;
try{if(config.apiKey&&config.authDomain&&config.projectId&&config.appId){auth=getAuth(initializeApp(config));onAuthStateChanged(auth,user=>{state.user=user;user?showApp(user):showLogin();});}}catch(error){console.error("Firebase initialization:",error);}
function showLogin(){$("login-screen").classList.remove("hidden");$("app").classList.add("hidden");}
function showApp(user){$("login-screen").classList.add("hidden");$("app").classList.remove("hidden");$("user-name").textContent=user.displayName||"Usuário";$("user-email").textContent=user.email||"";$("avatar").textContent=(user.displayName||"C").charAt(0).toUpperCase();loadChats();}
function current(){return state.chats.find(chat=>chat.id===state.currentId);}
function save(){const ok=writeChats(state.user?.uid,state.chats);if(!ok)toast("O armazenamento está cheio. Exporte ou apague conversas antigas.");renderHistory();}
function toast(message){const node=$("toast");node.textContent=message;node.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>node.classList.remove("show"),3500);}
function loadChats(){state.chats=readChats(state.user?.uid);if(!state.chats.length)startChat();else openChat(state.chats[0].id);renderHistory();}
function startChat(){const chat=createChat();state.chats.unshift(chat);state.currentId=chat.id;save();renderMessages();syncPaused();$("message-input").focus();}
function openChat(id){state.currentId=id;renderMessages();renderHistory();syncPaused();$("sidebar").classList.remove("open");}
function syncPaused(){const paused=!!current()?.paused;$("paused-banner").classList.toggle("hidden",!paused);$("message-input").disabled=paused;$("send-btn").disabled=paused;}
function renderHistory(){
 const list=$("history-list");list.replaceChildren();
 for(const chat of state.chats){const button=document.createElement("button");button.className="history-item"+(chat.id===state.currentId?" active":"");button.textContent=(chat.paused?"Pausada · ":"")+chat.title;button.title=chat.title;button.onclick=()=>openChat(chat.id);list.append(button);}
}
function renderMessages(){
 const chat=current(),list=$("messages");list.replaceChildren();$("welcome").classList.toggle("hidden",!!chat?.messages.length);
 for(const item of chat?.messages||[]){const wrap=document.createElement("article");wrap.className="message "+item.role;const avatar=document.createElement("div");avatar.className="msg-avatar";avatar.append(makeIcon(item.role==="user"?"user":"cloud",18));const bubble=document.createElement("div");bubble.className="bubble";bubble.textContent=item.content;wrap.append(avatar,bubble);list.append(wrap);}
 list.scrollTop=list.scrollHeight;extractCode();
}
function extractCode(){const last=[...(current()?.messages||[])].reverse().find(m=>m.role==="assistant"&&m.content.includes("```"));if(!last)return;const match=last.content.match(/```[\w+-]*\n([\s\S]*?)```/);if(match){state.code=match[1];$("code-output").textContent=state.code;}}
function setBusy(value){state.busy=value;$("send-btn").disabled=value||!!current()?.paused;$("send-btn").replaceChildren(makeIcon(value?"stop":"arrow-up",20));$("composer").setAttribute("aria-busy",String(value));}
async function send(text){
 const chat=current();if(!text.trim()||!chat||chat.paused||state.busy)return;
 if(containsAbuse(text)){chat.insults++;chat.messages.push({role:"assistant",content:chat.insults>=3?"Esta conversa foi pausada porque o tom continuou desrespeitoso. Você pode começar uma nova conversa quando quiser conversar com respeito.":"Quero ajudar, mas precisamos manter o respeito. Vamos continuar numa boa?"});if(chat.insults>=3)chat.paused=true;save();renderMessages();syncPaused();return;}
 chat.messages.push({role:"user",content:text.trim()});if(chat.messages.filter(m=>m.role==="user").length===1)chat.title=text.trim().slice(0,36);chat.updatedAt=Date.now();$("message-input").value="";save();renderMessages();setBusy(true);
 state.controller=new AbortController();
 try{const reply=await requestReply(chat.messages.slice(-30).map(m=>({role:m.role,content:m.content})),state.controller.signal);chat.messages.push({role:"assistant",content:reply});}
 catch(error){if(error.name!=="AbortError")chat.messages.push({role:"assistant",content:"Não consegui concluir sua solicitação: "+error.message});}
 finally{state.controller=null;setBusy(false);save();renderMessages();}
}
$("google-login").onclick=async()=>{if(!auth){$("login-note").textContent="Configure o Firebase no README para ativar o login Google.";return;}try{await signInWithPopup(auth,new GoogleAuthProvider());}catch(e){$("login-note").textContent="Não foi possível entrar: "+e.message;}};
$("logout").onclick=()=>auth&&signOut(auth);
$("new-chat").onclick=startChat;
$("composer").addEventListener("submit",e=>{e.preventDefault();send($("message-input").value);});
$("message-input").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();$("composer").requestSubmit();}});
document.querySelectorAll(".suggestion").forEach(button=>button.onclick=()=>send(button.dataset.prompt));
$("toggle-code").onclick=()=>$("code-panel").classList.toggle("hidden");$("close-code").onclick=()=>$("code-panel").classList.add("hidden");
$("copy-code").onclick=async()=>{if(!state.code)return toast("Ainda não há código para copiar.");try{await navigator.clipboard.writeText(state.code);toast("Código copiado.");}catch{toast("Não foi possível copiar neste navegador.");}};
$("download-code").onclick=()=>{if(!state.code)return toast("Ainda não há código para baixar.");const blob=new Blob([state.code],{type:"text/plain;charset=utf-8"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="clouder-code.txt";a.click();URL.revokeObjectURL(url);};
$("attach-btn").onclick=()=>$("file-input").click();
$("file-input").onchange=async event=>{const file=event.target.files?.[0];if(!file)return;if(file.size>500_000){toast("O arquivo precisa ter menos de 500 KB.");event.target.value="";return;}if(!/\.(txt|md|js|ts|jsx|tsx|css|html|json|lua|py|java|c|cpp|xml|csv)$/i.test(file.name)){toast("Formato não suportado. Envie um arquivo de texto ou código.");event.target.value="";return;}const content=await file.text();$("message-input").value+=`\n\n[Arquivo: ${file.name}]\n${content.slice(0,10000)}`;event.target.value="";$("message-input").focus();};
$("mic-btn").onclick=()=>{const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;if(!Speech)return toast("Ditado por voz não disponível. Tente usar o Chrome.");if(state.recognition){state.recognition.stop();state.recognition=null;$("mic-btn").classList.remove("recording");return;}const recognition=new Speech();state.recognition=recognition;recognition.lang="pt-BR";recognition.interimResults=true;recognition.continuous=false;recognition.onresult=e=>{let result="";for(let i=e.resultIndex;i<e.results.length;i++)result+=e.results[i][0].transcript;$("message-input").value=result;};recognition.onerror=()=>toast("Confira a permissão do microfone.");recognition.onend=()=>{$("mic-btn").classList.remove("recording");state.recognition=null;};$("mic-btn").classList.add("recording");recognition.start();};
$("open-sidebar").onclick=()=>$("sidebar").classList.add("open");$("close-sidebar").onclick=()=>$("sidebar").classList.remove("open");
$("open-settings").onclick=()=>$("settings-dialog").showModal();$("close-settings").onclick=()=>$("settings-dialog").close();
$("theme-select").onchange=e=>{document.documentElement.dataset.theme=e.target.value;localStorage.setItem("clouder_theme",e.target.value);};
const savedTheme=localStorage.getItem("clouder_theme")||"dark";$("theme-select").value=savedTheme;document.documentElement.dataset.theme=savedTheme;
$("clear-history").onclick=()=>{if(!confirm("Apagar todas as conversas salvas neste dispositivo?"))return;state.chats=[];startChat();toast("Histórico apagado.");};
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js",{scope:"./"}).catch(console.warn));
if(!auth)showLogin();
