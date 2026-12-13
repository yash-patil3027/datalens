import http from 'node:http';import fs from 'node:fs';
const html=fs.readFileSync('./index.html');
http.createServer(async(req,res)=>{
  if(req.method==='POST'&&req.url==='/api/ask'){
    let b='';for await(const c of req)b+=c;
    try{const {question,context}=JSON.parse(b);
      const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':process.env.ANTHROPIC_API_KEY,'anthropic-version':'2023-06-01'},
        body:JSON.stringify({model:process.env.MODEL||'claude-sonnet-5-5',max_tokens:600,system:'You answer questions about a dataset using only the summary provided. Be concise. If it cannot be answered from the summary, say what is missing.',messages:[{role:'user',content:`Dataset summary:\n${JSON.stringify(context).slice(0,20000)}\n\nQuestion: ${String(question).slice(0,500)}`}]})});
      const j=await r.json();res.setHeader('content-type','application/json');
      res.end(JSON.stringify({answer:(j.content||[]).map(x=>x.text).join('')}));
    }catch{res.statusCode=500;res.end('{}')}
  }else{res.setHeader('content-type','text/html');res.end(html)}
}).listen(process.env.PORT||3000);
