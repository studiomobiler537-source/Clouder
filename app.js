import { renderIcons, icon } from "./icons.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

const firebaseConfig = window.CLOUDER_FIREBASE_CONFIG || { apiKey:"", authDomain:"", projectId:"", appId:"" };
const $ = id => document.getElementById(id);
renderIcons();
const state = { user:null, chats:[], currentId:null, busy:false, recognition:null, code:"", file:null };
const badWords = ["porra","merda","caralho","buceta","fdp","filho da puta","idiota","burro","retardado","fuck","shit","bitch","asshole"];
let auth = null;
try { if(firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId && firebaseConfig.appId) { auth=getAuth(initializeApp(firebaseConfig)); onAuthStateChanged(auth,user=>{state.user=user; user?showApp(user):showLogin();}); } } catch(e){ console.error("Firebase:",e); }

function showLogin(){ $("login-screen").classList.remove("hidden"); $("app").classList.add("hidden"); }
function showApp(user){ $("login-screen").classList.add("hidden"); $("app").classList.remove("hidden"); $("user-name").textContent=user.displayName||"Usuário"; $("user-email").textContent=user.email||""; $("avatar").textContent=(user.displayName||"C").charAt(0).toUpperCase(); loadChats(); }
$("google-login").addEventListener("click",async()=>{ if(!auth){$("login-note").textContent="Configure o Firebase no README para ativar o login Google.";return;} try{await signInWithPopup(auth,new GoogleAuthProvider());}catch(e){$("login-note").textContent="Não foi possível entrar: "+e.message;} });
$("logout").onclick=()=>auth&&signOut(auth);
function loadChats(){try{state.chats=JSON.parse(localStorage.getItem("clouder_chats_"+(state.user?.uid||"guest"))||"[]");}catch{state.chats=[];} if(!state.chats.length)newChat(); else openChat(state.chats[0].id); renderHistory();}
function persist(){localStorage.setItem("clouder_chats_"+(state.user?.uid||"guest"),JSON.stringify(state.chats));renderHistory();}
function newChat(){const chat={id:crypto.randomUUID(),title:"Nova conversa",messages:[],insults:0,paused:false};state.chats.unshift(chat);state.currentId=chat.id;persist();renderMessages();$("paused-banner").classList.add("hidden");$("welcome").classList.remove("hidden");$("message-input").disabled=false;$("send-btn").disabled=false;$("message-input").focus();}
function current(){return state.chats.find(c=>c.id===state.currentId);}
function openChat(id){state.currentId=id;renderMessages();renderHistory();const c=current();$("paused-banner").classList.toggle("hidden",!c?.paused);$("message-input").disabled=!!c?.paused;$("send-btn").disabled=!!c?.paused;}
function renderHistory(){ $("history-list").innerHTML="";state.chats.forEach(c=>{const b=document.createElement("button");b.className="history-item"+(c.id===state.currentId?" active":"");b.textContent=(c.paused?"Pausada · ":"")+c.title;b.onclick=()=>openChat(c.id);$("history-list").append(b);});}
function renderMessages(){const c=current();$("messages").innerHTML="";$("welcome").classList.toggle("hidden",!!c?.messages.length);(c?.messages||[]).forEach(m=>{const wrap=document.createElement("div");wrap.className="message "+m.role;const av=document.createElement("div");av.className="msg-avatar";av.append(icon(m.role==="user"?"user":"cloud",18));const bubble=document.createElement("div");bubble.className="bubble";bubble.textContent=m.content;wrap.append(av,bubble);$("messages").append(wrap);});$("messages").scrollTop=$("messages").scrollHeight;extractCode();}
function extractCode(){const last=[...(current()?.messages||[])].reverse().find(m=>m.role==="assistant"&&m.content.includes("```"));if(last){const match=last.content.match(/```[\w+-]*\n([\s\S]*?)```/);if(match){state.code=match[1];$("code-output").textContent=state.code;}}}
function rude(text){const t=text.toLowerCase();return badWords.some(w=>new RegExp("(^|[^a-zá-ú])"+w.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"([^a-zá-ú]|$)","i").test(t));}
async function send(text){const c=current();if(!text.trim()||!c||c.paused||state.busy)return;if(rude(text)){c.insults++;c.messages.push({role:"assistant",content:c.insults>=3?"Eu não estou confortável com esse tipo de tratamento. Vou pausar esta conversa. Se quiser recomeçar com respeito, crie uma nova conversa.":"Eu quero ajudar, mas não gosto de ser insultada. Vamos conversar com respeito?"});if(c.insults>=3){c.paused=true;$("paused-banner").classList.remove("hidden");$("message-input").disabled=true;$("send-btn").disabled=true;}persist();renderMessages();return;}
c.messages.push({role:"user",content:text});if(c.messages.filter(m=>m.role==="user").length===1)c.title=text.slice(0,32);persist();renderMessages();$("message-input").value="";state.busy=true;$("send-btn").textContent="…";
try{const response=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:c.messages.map(m=>({role:m.role,content:m.content}))})});const data=await response.json();if(!response.ok)throw new Error(data.error||"Falha ao consultar a IA.");c.messages.push({role:"assistant",content:data.reply||"Não consegui gerar uma resposta."});}
catch(e){c.messages.push({role:"assistant",content:"Ainda não consegui acessar o cérebro da Clouder. "+e.message+" Configure OPENAI_API_KEY no servidor e publique a função /api/chat."});}
finally{state.busy=false;$("send-btn").replaceChildren(icon("arrow-up",20));persist();renderMessages();}}
$("composer").addEventListener("submit",e=>{e.preventDefault();send($("message-input").value);});
$("message-input").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();$("composer").requestSubmit();}});
$("new-chat").onclick=newChat;
document.querySelectorAll(".suggestion").forEach(b=>b.onclick=()=>send(b.dataset.prompt));
$("toggle-code").onclick=()=>$("code-panel").classList.toggle("hidden");$("close-code").onclick=()=>$("code-panel").classList.add("hidden");
$("copy-code").onclick=async()=>{if(state.code)await navigator.clipboard.writeText(state.code);};
$("download-code").onclick=()=>{if(!state.code)return;const blob=new Blob([state.code],{type:"text/plain"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="clouder-code.txt";a.click();URL.revokeObjectURL(a.href);};
$("attach-btn").onclick=()=>$("file-input").click();$("file-input").onchange=async e=>{const f=e.target.files[0];if(!f)return;if(f.size>1_000_000){alert("Escolha um arquivo de até 1 MB.");return;}const txt=await f.text();$("message-input").value+="\n\n[Arquivo: "+f.name+"]\n"+txt.slice(0,12000);};
$("mic-btn").onclick=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){alert("Ditado por voz não está disponível neste navegador. Tente Chrome.");return;}if(state.recognition){state.recognition.stop();state.recognition=null;$("mic-btn").classList.remove("recording");return;}const r=new SR();state.recognition=r;r.lang="pt-BR";r.interimResults=true;r.onresult=e=>{let s="";for(let i=e.resultIndex;i<e.results.length;i++)s+=e.results[i][0].transcript;$("message-input").value=s;};r.onend=()=>{$("mic-btn").classList.remove("recording");state.recognition=null;};r.onerror=()=>alert("Não foi possível capturar o áudio. Confira a permissão do microfone.");$("mic-btn").classList.add("recording");r.start();};
$("open-sidebar").onclick=()=>$("sidebar").classList.add("open");$("close-sidebar").onclick=()=>$("sidebar").classList.remove("open");
$("open-settings").onclick=()=>$("settings-dialog").showModal();$("close-settings").onclick=()=>$("settings-dialog").close();$("theme-select").onchange=e=>document.body.classList.toggle("light",e.target.value==="light");
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("/sw.js").catch(console.warn));
if(!auth)showLogin();