export default async function handler(req,res){
  if(req.method!=="POST")return res.status(405).json({error:"Método não permitido."});
  const key=process.env.OPENAI_API_KEY;
  if(!key)return res.status(503).json({error:"OPENAI_API_KEY não está configurada no servidor."});
  try{
    const messages=Array.isArray(req.body?.messages)?req.body.messages.slice(-30):[];
    const input=messages.filter(m=>["user","assistant"].includes(m.role)&&typeof m.content==="string").map(m=>({role:m.role,content:m.content.slice(0,12000)}));
    const upstream=await fetch("https://api.openai.com/v1/responses",{method:"POST",headers:{"Authorization":`Bearer ${key}`,"Content-Type":"application/json"},body:JSON.stringify({model:process.env.CLOUDER_MODEL||"gpt-4.1-mini",instructions:"Você é Clouder, uma assistente de IA prestativa, criativa e especialista em programação. Responda em português do Brasil por padrão. Seja amigável, clara e honesta. Ajude a planejar, escrever, explicar e depurar código. Quando criar código, use blocos Markdown com a linguagem indicada. Nunca diga que executou ou publicou código se não fez isso. Não revele segredos ou chaves.",input,max_output_tokens:1800})});
    const data=await upstream.json();
    if(!upstream.ok)return res.status(upstream.status).json({error:data.error?.message||"Erro no provedor de IA."});
    const reply=(data.output||[]).flatMap(item=>item.content||[]).filter(part=>part.type==="output_text").map(part=>part.text).join("\n");
    return res.status(200).json({reply:reply||"Não recebi texto de resposta."});
  }catch(error){return res.status(500).json({error:"Erro interno ao processar a mensagem."});}
}