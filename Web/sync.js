let identity,cacheKey,base=null,revision=0,busy=false,conflict=null,delay,ready=false
function statusText(msg){let e=$('#account');if(!e)return;if(guest)msg="Guest · Device";e.textContent=localWarning?'Storage full':msg;e.title='Account and backups';e.setAttribute('aria-live','polite')}
let localWarning=false
function checkpoint(data){
 if(!data||!validHero(JSON.parse(data)))return false
 try{localStorage.setItem(cacheKey+'.recovery',data);return true}catch{return false}
}
function restorePrevious(){
 let prev=localStorage.getItem(cacheKey+'.recovery')
 if(!prev||!validHero(JSON.parse(prev)))return alert('No valid recovery copy on this device.')
 if(!confirm('Restore your previous save? Your current progress will become the recovery copy.'))return
 if(!checkpoint(JSON.stringify(state)))return alert('Export your current save and free browser storage first.')
 state=upgrade(JSON.parse(prev));region=undefined;dlg.close();render();sync()
}
function storeLocal(){if(!ready)return;
try{
localStorage.setItem(cacheKey,JSON.stringify({base,revision,data:JSON.stringify(state)}));localWarning=false}catch{localWarning=true;statusText("Storage full")}
}
function save(){
if(!ready)return
storeLocal()
if(guest){statusText("");return}
if(JSON.stringify(state)!==base){statusText(conflict?'Resolve saves':'Saving…');clearTimeout(delay);delay=setTimeout(sync,400)}
}
async function api(path,opts={}){
if(guest){
 if(path==='profile')return {user:'guest',email:'Guest'}
 if(path==='progress'&&!opts.method)return {revision:0,data:null}
 throw Error('Sign in for online features')
}
let res=await fetch('/api/'+path,{cache:'no-store',...opts,headers:{...(identity?{'X-Ascend-User':identity.user}:{}),...opts.headers,...await credentials()},signal:AbortSignal.timeout(12000)})
if(res.status===409)return null
if(!res.ok)throw Error('Unavailable')
return res.json()
}
function adopt(row){
let hero=JSON.parse(row.data);if(!validHero(hero))throw Error("Invalid cloud save");state=upgrade(hero);base=row.data;revision=row.revision;region=undefined;conflict=null;render();storeLocal()
}
async function sync(){
if(guest){storeLocal();statusText("");return}
if(!ready||busy||conflict)return
busy=true
try{
let data=JSON.stringify(state)
if(!validHero(state)){statusText('Check save');return}
if(new Blob([data]).size>900000){statusText('Save too large');return}
if(data!==base){
let result=await api('progress',{method:'PUT',headers:{'Content-Type':'application/json','X-Ascend-User':identity.user,'X-Ascend-Device':device()},body:JSON.stringify({revision,data})})
if(!ready)return
if(result){base=data;revision=result.revision;storeLocal()}
else{let row=await api('progress');if(row.data===data){base=data;revision=row.revision;storeLocal()}else conflict=row}
}else if(!dlg.open){
let row=await api('progress')
if(row.revision>revision&&!dlg.open){
if(JSON.stringify(state)===base)adopt(row)
else conflict=row
}
}
statusText(conflict?'Resolve saves':JSON.stringify(state)===base?'Synced ✓':'Saving…')
}catch{statusText('Retry sync')}finally{busy=false}
}
function resolveSave(local){
if(!conflict||!confirm('Replace the other version? Export a backup first if you need both.'))return
if(!checkpoint(local?conflict.data:JSON.stringify(state)))return alert('Could not preserve both saves. Free browser storage and retry.')
if(local){revision=conflict.revision;base=conflict.data;conflict=null;save()}else adopt(conflict)
dlg.close();sync()
}
function account(){
panel(guest?'Guest adventure':'Account & sync','<p id=who></p><p class=sub>'+(guest?'Saved only in this browser. Anyone using it can open this hero. Export a backup before clearing site data or switching to an account. Import it after signing in.':'Your private account syncs across devices. A local copy stays on this browser.')+'</p>'+(guest?'':(conflict?'<p>Both devices changed. Choose a whole save to keep.</p><div class=row><button onclick="resolveSave(true)">This device · '+state.count+' quests</button><button onclick="resolveSave(false)">Cloud · '+Number(JSON.parse(conflict.data).count)+' quests</button></div>':'<button class=primary onclick="dlg.close();sync()">Sync now</button>'))+'<button onclick="downloadSave()">Export backup</button>'+(localStorage.getItem(cacheKey+'.recovery')?'<button onclick="restorePrevious()">Restore previous save</button>':'')+'<p class=sub>Before an import or conflict resolution, this device keeps one recovery copy. Export backups privately. They include your journal.</p><label>Import your ASCEND backup<input type=file accept=".json" id=restore></label><button onclick="leaveHero()">'+(guest?'Return to welcome':'Sign out')+'</button>')
$('#who').textContent=(identity.email||'Private account')+' · ASCEND 21'
if(localWarning||$('#account').textContent==='Save too large')$('#who').textContent+=' · Export now. Free storage or shorten your journal to resume saving.'
$('#restore').onchange=async e=>{
try{
let file=e.target.files[0];if(!file||file.size>900000)throw Error()
let s=JSON.parse(await file.text())
if(!validHero(s))throw Error()
if(confirm('Replace progress with your own backup for '+s.name+'? Only import files you created.')){if(!checkpoint(JSON.stringify(state)))return alert('Could not create a recovery copy. Free browser storage and retry.');state=upgrade(s);region=undefined;dlg.close();render();sync()}
}catch{alert('Could not load this backup.')}
}
}
async function boot(){
try{
identity=await api('profile');localStorage.removeItem('offlineHero');cacheKey=guest?'ascend21.guest':'aster7.'+identity.user
let cached=null
try{
let value=JSON.parse(localStorage.getItem(cacheKey)||'null')
if(value&&Number.isSafeInteger(value.revision)&&validHero(JSON.parse(value.data)))cached=value
}catch{}
if(!cached&&localStorage.getItem(cacheKey)&&navigator.onLine===false)throw Error('Connect to recover')
if(cached){revision=cached.revision;base=cached.base;state=upgrade(JSON.parse(cached.data))}
else{let row=await api('progress');if(row.data)adopt(row)}
ready=true;render();stepLink();sync()
setInterval(()=>{if(!document.hidden)sync()},12000);window.addEventListener('online',sync);window.addEventListener('focus',sync)
}catch{$('main').innerHTML='<p>Unable to open your account. Check your connection and reload.</p><button class=primary onclick="location.reload()">Retry</button><a href="/access">Return to welcome</a>'}
}
boot()

function exitAccount(){
if((busy||conflict||JSON.stringify(state)!==base)&&!confirm('Changes have not synced. Sign out and discard unsynced changes on this device?'))return false
ready=false;clearTimeout(delay);localStorage.removeItem(cacheKey);localStorage.removeItem(cacheKey+'.recovery');localStorage.removeItem('offlineHero');return true
}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
