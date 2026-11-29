const OPT=[['はい','いいえ'],['はい','いいえ'],['YouTube','インスタ','友達から','その他'],['1万未満','2万〜5万トロ','6万〜9万トロ','10万トロ以上'],['小学生','中高生','大学生','社会人','答えたくない']];
const DEV=['iPhone','Androidスマートフォン','iPad','Androidタブレット','Windowsパソコン','Mac','その他'];
const res=(s,b)=>({statusCode:s,headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});
exports.handler=async(e)=>{
  if(e.httpMethod!=='POST')return res(405,{error:'method'});
  let b;try{b=JSON.parse(e.body||'{}')}catch{return res(400,{error:'bad json'})}
  const a=b.a;
  if(!Array.isArray(a)||a.length!==5||!a.every((v,i)=>OPT[i].includes(v))||!DEV.includes(b.device))return res(400,{error:'invalid'});
  const K=process.env.SUPABASE_SERVICE_KEY;
  const r=await fetch(process.env.SUPABASE_URL+'/rest/v1/responses',{method:'POST',
    headers:{apikey:K,...(K.startsWith('eyJ')?{Authorization:'Bearer '+K}:{}),'Content-Type':'application/json',Prefer:'return=minimal'},
    body:JSON.stringify({a1:a[0],a2:a[1],a3:a[2],a4:a[3],a5:a[4],device:b.device})});
  return r.ok?res(200,{ok:true}):res(502,{error:'db'});
};
