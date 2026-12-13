const season=()=>Math.floor(((new Date().getMonth()+1)%12)/3)
const totalXP=()=>state.stats.reduce((a,b)=>a+b,0)
const cycleXP=()=>totalXP()-19800*(state.cycles||0)
function decorate(){
panel('Your keep','<p>Choose the castle roof and banner in the village.</p>'+dyes.map((c,i)=>'<button onclick="state.banner='+i+';save();village()">'+(i===(state.banner||0)?'✓ ':'')+c+'</button>').join(''))
}
function legends(){
let s=state,level=1+Math.floor(cycleXP()/200),rank=['Warden','Sage','Mystic'].indexOf(s.role),title=['Star Sentinel','Oracle','Dreamweaver'][rank]
let names=['Frost fox','Bloom griffin','Sun phoenix','Ember stag'],events=['Winterlight','Springtide','Solar festival','Harvest moon'],scores=[0,0,0,0]
for(let [key,value] of Object.entries(s.journal)){let date=new Date(key);scores[Math.floor(((date.getMonth()+1)%12)/3)]+=value}
let now=season()
panel('Hall of legends',`<div class=portal><small>Rebirth ${s.cycles||0}</small><h2>Level ${level}</h2>${totalXP()} lifetime XP</div><p>At level 100, start a new cycle with +5 gold per rebirth on every quest. Keep your stats, skills, dragon and items.</p><button class=primary onclick="rebirth()" ${level<100?'disabled':''}>Rebirth</button><p>${s.role} → ${title} · +5 XP per quest</p><button onclick="state.evolved=state.role;render();legends()" ${totalXP()<1800||s.evolved===s.role?'disabled':''}>${s.evolved===s.role?'Evolved':totalXP()<1800?'Unlock at 1,800 lifetime XP':'Evolve class'}</button><h2>${events[now]}</h2><p>Complete five quests in a season to collect its guardian. Each one adds 1 gold per quest. Seasonal progress accumulates each year.</p>`+names.map((n,i)=>`<div class=quest><div class=text>${icon(['moon','feather','flame','star'][i])} ${n}<div class=sub>${events[i]} · ${scores[i]} / 5 quests</div></div><button ${s.guardians?.includes(i)||scores[i]<5?'disabled':''} onclick="collect(${i})">${s.guardians?.includes(i)?'Collected':scores[i]>=5?'Collect':i===now?'Active':'Locked'}</button></div>`).join(''))
}
function collect(i){state.guardians=[...new Set([...(state.guardians||[]),i])];render();legends()}
function rebirth(){if(cycleXP()>=19800&&confirm('Begin another cycle? Your displayed level will spend 99 levels. Lifetime progress stays intact.')){state.cycles=(state.cycles||0)+1;render();legends()}}
function briefing(){
let todo=state.quests.filter(q=>q[3]!==day()).sort((a,b)=>a[2]-b[2]),recent=0
for(let i=1;i<=7;i++){let d=new Date();d.setDate(d.getDate()-i);recent+=state.journal[d.toDateString()]||0}
let m=recent>=21?30:recent>=7?15:5
return {m,first:todo[0]?.[0],text:(new Date().getHours()<12?'Good morning':'Welcome back')+', '+state.name+'. You finished '+recent+' quests in the previous seven days. '+(todo.length?todo.length+' left today. Try '+todo[0][0]+' first.':'Your quest board is clear.')+' I suggest a '+m+' minute focus session.'}
}
function coach(){
let brief=briefing()
panel('Dragon counsel',`<div class=quest><div class=text>${escapeText(brief.text)}</div></div><div class=row><button onclick="if(!state.session)startSession(${brief.m});else focusView()">Focus</button><button onclick="planner();document.querySelector('#goal').value=state.aim||''">Quest Master</button></div><label>Personal goal<input id=aim maxlength=44></label><button class=primary id=daily>Plan today’s quest</button><p id=result></p><div id=chat></div><form id=ask><input aria-label="Ask your dragon" maxlength=300 placeholder="Ask about focus, goals or progress"><button class=primary>Ask ${escapeText(state.pet||'the dragon')}</button></form><p class=sub>On-device AI when installed. Guided replies otherwise. Chat clears when you close this panel.</p>`)
$('#aim').value=state.aim||''
let history=[],chat=$('#chat'),ask=$('#ask')
async function answer(prompt,fallback){
try{
if(window.LanguageModel&&await LanguageModel.availability()==='available'){
let model=await LanguageModel.create()
try{let text=await model.prompt('You are a supportive dragon productivity coach. Keep it short. '+brief.text+' Goal: '+(state.aim||'')+' '+history.slice(-4).join('\n')+' '+prompt);if(text.trim())return [text.trim(),'On-device AI']}finally{model.destroy()}
}
}catch{}
return [fallback,'Guided']
}
$('#daily').onclick=async e=>{
let goal=$('#aim').value.trim(),out=$('#result'),btn=e.currentTarget
if(!goal){out.textContent='Enter your goal first.';return}
state.aim=goal;save();btn.disabled=true
let [title,mode]=await answer('Return only one concrete activity title, under 60 characters for '+brief.m+' minutes toward this goal.','Practice '+goal)
if(!out.isConnected)return
btn.disabled=false;title=title.slice(0,60)+' · '+brief.m+' min'
out.textContent=mode+' · '+title
let add=document.createElement('button');add.textContent='Add to daily quests';add.onclick=()=>{if(!state.quests.some(q=>q[0]===title))state.quests.push([title,3,brief.m*2]);render();add.disabled=true;add.textContent='Added'};out.append(add)
}
ask.onsubmit=async e=>{
e.preventDefault();let field=ask.querySelector('input'),q=field.value.trim();if(!q||field.disabled)return
field.disabled=true
let fallback=/goal|plan|start/i.test(q)?'Choose one small step toward '+(state.aim||'your goal')+' and work on it for '+brief.m+' minutes.':/focus|tired|stress/i.test(q)?'Take a short break. Then silence distractions and try five minutes on one task.':brief.text
let [reply,mode]=await answer(q,fallback);history.push(q,reply)
let p=document.createElement('p');p.textContent=q+' — '+mode+' · '+reply;chat.append(p);field.value='';field.disabled=false;field.focus()
}
}
function mobile(){
panel('Mobile & activity','<p>Add ASCEND to your home screen. Sign in online to open the app. If you lose connection while playing, your changes will sync when you reconnect.</p><button onclick="install()">Install</button><button onclick="schedulePlan()">Calendar</button><button id=pushSetting onclick="alerts(this)"></button><label>Steps today<input type=number min=0 max=200000 id=steps></label><button class=primary id=logSteps>Save steps</button><p id=stepMsg></p><p>Record the count from your phone or companion app. Reach 1,000 steps to earn 15 Vitality XP once a day.</p>')

$("#pushSetting").textContent=localStorage.alerts?"Disable save notifications":"Enable save notifications"
$('#steps').value=state.log[day()]?.steps||0
$('#logSteps').onclick=()=>{let f=$('#steps');if(!f.value||!f.checkValidity())return;let r=record();r.steps=+f.value;if(r.steps>=1000&&!r.paid){r.paid=true;rewardXP(15,2)}save();$('#stepMsg').textContent='Saved · '+r.steps+' steps'+(r.paid?' · XP awarded':'')}
}
function device(){return localStorage.asterDevice|| (localStorage.asterDevice=crypto.randomUUID())}
async function alerts(btn){
btn.disabled=true
try{
let post=endpoint=>api('alerts',{method:'POST',headers:{'X-Ascend-User':identity.user,'Content-Type':'application/json'},body:JSON.stringify({id:device(),endpoint})})
if(!('PushManager' in window)||await Notification.requestPermission()!=='granted')throw Error()
await navigator.serviceWorker.register('/offline.js')
let reg=await navigator.serviceWorker.ready,old=await reg.pushManager.getSubscription()
if(old)await old.unsubscribe()
if(localStorage.alerts){await post(null);localStorage.removeItem('alerts');btn.textContent='Enable save notifications'}
else{
let {pub}=await post()
let sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:pub})
await post(sub.endpoint);localStorage.alerts='on';btn.textContent='Disable save notifications'
}
}catch{btn.textContent='Push unavailable · Retry'}finally{btn.disabled=false}
}
function stepLink(){
let m=location.hash.match(/^#steps=(\d{1,6})$/)
if(m&&ready){history.replaceState(null,'',location.pathname);mobile();$('#steps').value=m[1];$('#stepMsg').textContent='Review this reading before saving.'}
}
window.addEventListener('hashchange',stepLink)
