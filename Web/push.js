const b64=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_')
async function pushTable(db){await db.prepare('CREATE TABLE IF NOT EXISTS alerts (owner TEXT, id TEXT, endpoint TEXT, pub TEXT, priv TEXT, PRIMARY KEY(owner,id))').run()}
async function subscriptions(req,db,user){
if(req.method!=='POST'||req.headers.get('x-ascend-user')!==user)return reply({},403)
await pushTable(db)
const {id,endpoint}=await req.json()
if(!/^[a-zA-Z0-9-]{16,64}$/.test(id))return reply({},400)
if(endpoint===null){await db.prepare('DELETE FROM alerts WHERE owner=? AND id=?').bind(user,id).run();return reply({})}
if(endpoint){
let u=new URL(endpoint)
if(u.protocol!=='https:'||u.port||u.username||u.password||!['fcm.googleapis.com','updates.push.services.mozilla.com','web.push.apple.com','push.services.mozilla.com'].includes(u.hostname))return reply({},400)
await db.prepare('UPDATE alerts SET endpoint=? WHERE owner=? AND id=?').bind(u.href,user,id).run();return reply({})
}
let keys=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify'])
let pub=b64(await crypto.subtle.exportKey('raw',keys.publicKey)),priv=JSON.stringify(await crypto.subtle.exportKey('jwk',keys.privateKey))
await db.prepare('INSERT OR REPLACE INTO alerts VALUES (?,?,NULL,?,?)').bind(user,id,pub,priv).run()
return reply({pub})
}
async function notifyOthers(db,user,current){
await pushTable(db)
let {results}=await db.prepare('SELECT * FROM alerts WHERE owner=? AND id!=? AND endpoint IS NOT NULL LIMIT 8').bind(user,current).all()
for(let a of results){
let enc=new TextEncoder(),part=o=>b64(enc.encode(JSON.stringify(o)))
let body=part({typ:'JWT',alg:'ES256'})+'.'+part({aud:new URL(a.endpoint).origin,sub:'https://ascend-aster.wavymallard32.chatgpt.site/',exp:Math.floor(Date.now()/1000)+3600})
let key=await crypto.subtle.importKey('jwk',JSON.parse(a.priv),{name:'ECDSA',namedCurve:'P-256'},false,['sign'])
let sig=b64(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},key,enc.encode(body)))
let r=await fetch(a.endpoint,{method:'POST',redirect:'error',headers:{TTL:'180',Authorization:'vapid t='+body+'.'+sig+', k='+a.pub},body:new Uint8Array(0)})
if([404,410].includes(r.status))await db.prepare('DELETE FROM alerts WHERE owner=? AND id=?').bind(user,a.id).run()
}
}
