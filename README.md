# Clouder AI

Clouder é um aplicativo web/PWA de conversa e programação, com interface azul, ícones SVG desenhados por JavaScript e arquitetura modular.

## Estrutura
- `index.html`: estrutura da interface.
- `styles.css`: layout responsivo, temas escuro/claro e componentes visuais.
- `src/js/main.js`: inicialização e eventos da interface.
- `src/js/icons.js`: criação dos ícones vetoriais via JavaScript.
- `src/js/chat.js`: comunicação com a API e filtro simples de linguagem abusiva.
- `src/js/storage.js`: histórico local de conversas.
- `api/chat.js`: endpoint servidor que conversa com a OpenAI.
- `sw.js` e `manifest.webmanifest`: suporte PWA.

## Publicação na Vercel
1. Importe o repositório na Vercel.
2. Configure `OPENAI_API_KEY` nas variáveis de ambiente da Vercel.
3. Opcionalmente configure `CLOUDER_MODEL` (padrão `gpt-4.1-mini`).
4. Faça um novo deploy.

## Login Google
1. Crie um projeto no Firebase e ative Authentication → Google.
2. Registre um aplicativo Web e copie os valores de configuração.
3. Antes do script modular em `index.html`, configure `window.CLOUDER_FIREBASE_CONFIG` com `apiKey`, `authDomain`, `projectId` e `appId`.
4. Adicione o domínio da Vercel aos domínios autorizados do Firebase.

Exemplo:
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

## Recursos
- Login Google via Firebase (depende da configuração).
- Chat com histórico local, múltiplas conversas e botão de apagar histórico.
- Respostas da IA via OpenAI Responses API (depende de `OPENAI_API_KEY`).
- Ditado por voz no navegador quando suportado.
- Anexos de arquivos de texto/código até 500 KB.
- Painel para copiar e baixar blocos de código.
- Tema azul noturno e tema claro.
- Ícones SVG gerados por script, sem emojis como ícones da interface.
- PWA com cache de arquivos essenciais.

## Limitações e segurança
- Histórico salvo no navegador atual; ainda não sincroniza entre dispositivos.
- A captura de voz depende do suporte e da permissão do navegador.
- Anexos são enviados como texto no prompt; não são upload de arquivos para armazenamento remoto.
- O painel de código não executa programas nem substitui um IDE.
- A limitação de requisições do endpoint é em memória e pode reiniciar em instâncias serverless; para uso público maior, adicione autenticação verificada no servidor e rate limit persistente.
- A IA não funciona até configurar a chave da OpenAI na Vercel. Nunca coloque essa chave no navegador ou no GitHub.
