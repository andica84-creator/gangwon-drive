// Fixed allowlist; metadata only, no arbitrary URL proxy.
module.exports = async function handler(req,res){
 if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({error:'GET only'})}
 const ids=['rock_09','mossy_rock','asphalt_01'];
 const result=await Promise.allSettled(ids.map(async id=>{
  const r=await fetch('https://api.polyhaven.com/files/'+id,{headers:{'User-Agent':'GangwonDrive/5.7 (https://gangwon-drive.vercel.app; scenic driving game)'},signal:AbortSignal.timeout(7000)});
  if(!r.ok)throw new Error('upstream '+r.status);
  const j=await r.json(),safe=f=>f&&typeof f.url==='string'&&f.url.startsWith('https://dl.polyhaven.org/')?f.url:null;
  if(id==='rock_09'){const f=j.gltf?.['1k']?.gltf;return [id,{model:safe(f),include:Object.fromEntries(Object.entries(f?.include||{}).map(([k,v])=>[k,safe(v)]).filter(([,v])=>v))}]}
  const pick=(...keys)=>{for(const k of keys){const f=safe(j[k]?.['1k']?.jpg)||safe(j[k]?.['1k']?.png);if(f)return f}return null};
  return [id,{diff:pick('Diffuse','diff'),normal:pick('nor_gl'),rough:pick('Rough','rough')}]
 }));
 const data=Object.fromEntries(result.filter(x=>x.status==='fulfilled').map(x=>x.value));
 res.setHeader('Cache-Control','public, s-maxage=86400, stale-while-revalidate=604800');
 return res.status(200).json(data)
};