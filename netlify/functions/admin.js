const crypto=require('crypto');
const res=(s,b)=>({statusCode:s,headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});
const same=(x,y)=>{const a=crypto.createHash('sha256').update(String(x)).digest(),b=crypto.createHash('sha256').update(String(y)).digest();return crypto.timingSafeEqual(a,b)};
exports.handler=async(e)=>{
  if(e.httpMethod!=='POST')return res(405,{error:'method'});
  let b;try{b=JSON.parse(e.body||'{}')}catch{return res(400,{error:'bad json'})}
  if(!process.env.ADMIN_PASSWORD||!same(b.password||'',process.env.ADMIN_PASSWORD))return res(401,{error:'unauthorized'});
  const K=process.env.SUPABASE_SERVICE_KEY,U=process.env.SUPABASE_URL+'/rest/v1/responses';
  const h={apikey:K,...(K.startsWith('eyJ')?{Authorization:'Bearer '+K}:{})};
  if(b.action==='list'){
    const r=await fetch(U+'?select=*&order=id.desc&limit=10000',{headers:h});
    return r.ok?res(200,{rows:await r.json()}):res(502,{error:'db'});
  }
  if(b.action==='delete'){
    const r=await fetch(U+'?id=gt.0',{method:'DELETE',headers:{...h,Prefer:'return=minimal'}});
    return r.ok?res(200,{ok:true}):res(502,{error:'db'});
  }
  return res(400,{error:'unknown action'});
};
