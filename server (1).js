import http from 'node:http';import fs from 'node:fs';
const html=fs.readFileSync('./index.html');
const MODEL=process.env.MODEL||'gemini-2.5-flash';
http.createServer(async(req,res)=>{
  if(req.method==='POST'&&req.url==='/api/ask'){
    let b='';for await(const c of req)b+=c;
    try{const {question,context}=JSON.parse(b);
      const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,{method:'POST',
        headers:{'content-type':'application/json','x-goog-api-key':process.env.GEMINI_API_KEY},
        body:JSON.stringify({systemInstruction:{parts:[{text:'You answer questions about a dataset using only the summary provided. Be concise. If it cannot be answered from the summary, say what is missing.'}]},
          contents:[{role:'user',parts:[{text:`Dataset summary:\n${JSON.stringify(context).slice(0,20000)}\n\nQuestion: ${String(question).slice(0,500)}`}]}]})});
      const j=await r.json();res.setHeader('content-type','application/json');
      res.end(JSON.stringify({answer:(j.candidates?.[0]?.content?.parts||[]).map(x=>x.text).join('')}));
    }catch{res.statusCode=500;res.end('{}')}
  }else{res.setHeader('content-type','text/html');res.end(html)}
}).listen(process.env.PORT||3000);
