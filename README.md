# Clouder AI

Interface inicial da Clouder: visual azul/cartoon, ícones SVG gerados por JavaScript, login Google via Firebase, chat, histórico local, ditado por microfone, anexos de texto e painel de código. A API de IA usa a API Responses da OpenAI no servidor.

## Publicar na Vercel
1. Importe este repositório na Vercel.
2. Em **Environment Variables**, adicione `OPENAI_API_KEY` (segredo da API; nunca coloque no JavaScript do navegador).
3. Opcional: adicione `CLOUDER_MODEL` (padrão: `gpt-4.1-mini`).
4. Faça deploy. A rota `/api/chat` será executada no servidor.

## Ativar login Google
1. Crie um projeto no Firebase Console e habilite Authentication → Sign-in method → Google.
2. Em Project settings → Your apps, registre um app Web.
3. No HTML, antes do carregamento de `app.js`, defina `window.CLOUDER_FIREBASE_CONFIG` com os valores públicos do Firebase: `apiKey`, `authDomain`, `projectId`, `appId`.
4. Em Authentication → Settings → Authorized domains, adicione seu domínio de deploy e localhost para desenvolvimento.

Exemplo (substitua pelos valores do seu projeto):
```html
<script>
window.CLOUDER_FIREBASE_CONFIG = {
  apiKey: "SUA_API_KEY_FIREBASE",
  authDomain: "SEU_PROJETO.firebaseapp.com",
  projectId: "SEU_PROJETO",
  appId: "SEU_APP_ID"
};
</script>
```

## O que já está implementado
- Interface responsiva azul, identidade visual própria e botões com estilo cartoon.
- Ícones desenhados como SVG por JavaScript, sem emojis usados como ícones na interface.
- Login Google pronto para receber configuração Firebase.
- Chat com histórico salvo localmente no navegador.
- Captura de voz por reconhecimento de fala do navegador (Chrome; requer permissão).
- Anexar arquivos de texto pequenos.
- Painel para visualizar, copiar e baixar blocos de código enviados pela IA.
- Limite de respeito: após três mensagens com insultos detectados, a conversa atual é pausada; uma nova conversa reinicia o diálogo.
- PWA instalável e cache básico da interface.

## Importante
- Login Google não funciona até configurar Firebase e domínios autorizados.
- A IA não responde até configurar `OPENAI_API_KEY` na Vercel.
- O histórico atual fica no armazenamento local deste navegador, não sincroniza entre dispositivos.
- O ditado depende do suporte do navegador e da permissão de microfone.
- O painel de código mostra e permite copiar/baixar código gerado; execução de código, terminal, editor multi-arquivo, upload de projetos e colaboração ainda não estão implementados.
- Não coloque chaves privadas no repositório. A chave da IA deve existir somente nas variáveis de ambiente do servidor.
