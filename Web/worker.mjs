const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}})
export default {async fetch(req,env,ctx){
const path=new URL(req.url).pathname
const page=body=>new Response(body,{headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'private,no-store','Referrer-Policy':'no-referrer'}})
const url=env.SUPABASE_URL,key=env.SUPABASE_PUBLISHABLE_KEY
const enabled=/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)&&/^sb_publishable_[\w-]+$/.test(key)
const scripts=enabled?`<script src="/supabase.js"></script><script>window.ascendAuth=supabase.createClient("${url}","${key}",{auth:{flowType:"pkce"}}).auth</script>`:''
let user=req.headers.get('oai-authenticated-user-id'),email=req.headers.get('oai-authenticated-user-email')
if(path==='/world.webp')return new Response(Uint8Array.from(atob(chart),c=>c.charCodeAt(0)),{headers:{'content-type':'image/webp','Cache-Control':'public,max-age=86400'}})
if(Object.hasOwn(assets,path))return new Response(assets[path],{headers:{'Content-Type':'text/javascript','Cache-Control':'no-cache'}})
if(path==='/guest')return page(html.replaceAll('Synced to your private account.','Stored in this browser.'))
if(path==='/play'&&enabled)return page(html.replace('<script>',scripts+'<script>'))
if(['/access','/reset','/play'].includes(path)||(!user&&['/','/Ascend.html'].includes(path))){
 const buttons=env.GOOGLE_ENABLED==='true'?'<button type="button" id="google">Continue with Google</button>':''
 return page(welcome.replace('<!--LOGIN-->',()=>enabled?scripts+buttons+signin:''))
}
if(path.startsWith('/api/')&&req.headers.has('X-Ascend-Token')){
 if(!enabled)return reply({},401)
 try{
 const response=await fetch(url+'/auth/v1/user',{headers:{apikey:key,Authorization:'Bearer '+req.headers.get('X-Ascend-Token')},redirect:'error',signal:AbortSignal.timeout(7000)})
 if(!response.ok)return reply({},401)
 const profile=await response.json()
 if(!profile.id||!profile.email_confirmed_at)return reply({},403)
 user='sb:'+profile.id
 email=profile.email
 }catch{return reply({},503)}
}
if(!user&&path.startsWith('/api/'))return reply({error:'Sign in required'},401)
if(path==='/api/realm')return realm(req,env.DB,user)
if(path==='/api/alerts')return subscriptions(req,env.DB,user)
if(path==='/api/profile'){
if(req.method==='GET')return reply({user,email})
return reply({},405)
}
if(path==='/api/progress'){
const db=env.DB
if(req.method==="GET"&&req.headers.has("x-ascend-user")&&req.headers.get("x-ascend-user")!==user)return reply({},403)
if(!db)return reply({error:'Storage unavailable'},503)
await db.prepare('CREATE TABLE IF NOT EXISTS heroes (owner TEXT PRIMARY KEY, revision INTEGER NOT NULL, data TEXT NOT NULL)').run()
if(req.method==='GET'){
const row=await db.prepare('SELECT revision,data FROM heroes WHERE owner=?').bind(user).first()
return reply(row||{revision:0,data:null})
}
if(req.method!=='PUT'||req.headers.get('x-ascend-user')!==user||req.headers.get('content-type')!=='application/json')return reply({},403)
const {revision,data}=await req.json().catch(()=>null)||{}
try{if(!validHero(JSON.parse(data)))return reply({error:'Invalid save'},400)}catch{return reply({},400)}
if(!Number.isSafeInteger(revision)||revision<0||typeof data!=='string'||new TextEncoder().encode(data).length>900000)return reply({},400)
let result=revision===0?await db.prepare('INSERT OR IGNORE INTO heroes VALUES (?,1,?)').bind(user,data).run():await db.prepare('UPDATE heroes SET data=?, revision=revision+1 WHERE owner=? AND revision=?').bind(data,user,revision).run()
if(result.meta.changes&&ctx)ctx.waitUntil(notifyOthers(db,user,req.headers.get('x-ascend-device')||''))
return result.meta.changes?reply({revision:revision+1}):reply({},409)
}
if(path==='/'||path==='/Ascend.html')return new Response(html,{headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'private,no-store'}})
if(path==='/manifest.webmanifest')return new Response(manifest,{headers:{'Content-Type':'application/manifest+json'}})
if(images[path])return new Response(Uint8Array.from(atob(images[path]),c=>c.charCodeAt(0)),{headers:{'Content-Type':'image/png'}})
return new Response('Missing',{status:404})
}}
