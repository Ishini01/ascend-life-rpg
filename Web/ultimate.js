const disciplines=['Learning','Creative work','Wellbeing','Daily routines']
const tones=['Gentle','Direct','Playful']
const moods=['Low','Okay','Good']
const arch=()=>state.journey??={chapter:0,choices:[],found:[],place:0,settings:[],tone:0,track:0,minutes:15,note:'',started:state.count}
function applyPrefs(){
 let p=state.journey?.settings||[]
 for(let name of ['contrast','large','still','plain'])document.body.classList.toggle(name,p.includes(name))
}
function profileSetup(){
 let j=arch()
 panel('Your adventure',`<p>Start with one goal. All activities can be adapted or skipped. Existing quests stay on your board.</p><form><label>Hero name<input id=heroName maxlength=18 required></label><label>My priority<select id=track>${disciplines.map(t=>'<option>'+t+'</option>').join('')}</select></label><label>My goal<input maxlength=44 id=myGoal placeholder="e.g. Learn Python"></label><label>Time available<select id=available>${[5,10,15,20,30,45,60].map(m=>'<option value="'+m+'">'+m+' minutes</option>').join('')}</select></label><label>Dragon personality<select id=tone>${tones.map(t=>'<option>'+t+'</option>').join('')}</select></label><label>Remember for coaching<textarea id=memory rows=2 maxlength=300 placeholder="I prefer short sessions after lunch."></textarea></label><p class=sub>Only what you save here is remembered as coaching context. Clear this field to forget it.</p>${!state.count&&!j.enrolled?'<label class=option><input id=simpleStart type=checkbox>Start with one tailored quest</label>':''}<fieldset><legend>Display & accessibility</legend>${['contrast','large','still','plain'].map((k,i)=>`<label class=option><input type=checkbox value="${k}" ${j.settings.includes(k)?'checked':''}>${['High contrast','Larger text','Reduce motion','Simple dashboard'][i]}</label>`).join('')}</fieldset><button class=primary>Save preferences</button></form>`)
 $('#heroName').value=state.name;$('#track').selectedIndex=j.track;$('#tone').selectedIndex=j.tone;$('#memory').value=j.note;$('#myGoal').value=state.aim||'';$('#available').value=j.minutes
 $('form').onsubmit=ev=>{
 ev.preventDefault()
 state.name=$('#heroName').value.trim()||state.name
 Object.assign(j,{track:$('#track').selectedIndex,tone:$('#tone').selectedIndex,minutes:+$('#available').value,note:$('#memory').value.trim(),settings:Array.from(dlg.querySelectorAll('fieldset input:checked'),x=>x.value),enrolled:true})
 state.aim=$('#myGoal').value.trim()
 if($('#simpleStart')?.checked&&confirm('Replace this board with a single starter quest?'))state.quests=[[(state.aim||actions[j.track][0])+' · '+j.minutes+' min',[1,3,4,3][j.track],j.minutes*2]]
 dlg.close();render();sanctuary()
 }
}
function dateBack(i){let d=new Date();d.setDate(d.getDate()-i);return d.toDateString()}
function minutesToday(){let j=arch(),d=state.log[day()]||{};return d.energy===0||d.mood===0?5:d.energy===1?Math.min(15,j.minutes):j.minutes}
const actions=[
 ['Choose a topic','Study one example','Try it yourself','Explain the idea','Practice from memory','Review a mistake','Demonstrate what you learned'],
 ['Sketch a concept','Gather materials','Make a draft','Improve one detail','Try another approach','Review your work','Finish a small piece'],
 ['Choose a comfortable activity','Take a quiet pause','Try a gentle movement or breathing break','Make time for rest','Check in with yourself','Repeat a helpful routine','Reflect on what felt good'],
 ['Pick one priority','Clear a small space','Prepare a checklist','Finish one small task','Organize tomorrow','Simplify a routine','Review the week']]
function mission(plan,i){
 if(plan.steps)return (i===plan.days-1?'Finale · ':i%7===6?'Weekly boss · ':'')+plan.steps[i]
 const python=/\bpython\b/i.test(plan.goal)
 const topic=python?['variables and strings','lists and loops','functions and dictionaries','files and exceptions','a small project'][Math.floor(i/7)]:plan.goal
 const task=python?actions[0][i%7]:actions[plan.track][i%7]
 return (i===plan.days-1?'Finale · Show your progress':i%7===6?'Weekly boss · '+task:task)+' — '+topic
}
function sanctuary(){
 let j=arch(),d=state.log[day()]||{},p=j.plan
 panel('Dragon Sanctuary',`<div class=valley><small>${tones[j.tone]} guide</small><h2>${escapeText(state.pet||'Ember')}</h2><p>${minutesToday()} minutes today</p></div><p>${escapeText(briefing().text)}</p><div class=row><button class=primary onclick="coach()">Talk to dragon</button><button onclick="profileSetup()">Preferences</button></div><h3>Daily check-in</h3><div class=split><label>Mood<select id=mood>${moods.map(m=>'<option>'+m+'</option>').join('')}</select></label><label>Energy<select id=energy><option>Low</option><option>Steady</option><option>High</option></select></label></div><button onclick="Object.assign(record(),{mood:$('#mood').selectedIndex,energy:$('#energy').selectedIndex});save();sanctuary()">Save check-in</button>${d.energy===0||d.mood===0?'<p>Consider a rest day. A five-minute session is optional. Your plan can wait.</p>':''}
 ${!p?`<h3>Build a goal roadmap</h3><label>Goal<input id=aimPlan maxlength=44></label><label>Length<select id=duration><option value=7>7 days</option><option value=14>14 days</option><option value=30 selected>30 days</option></select></label><button class=primary id=makePlan>Build plan</button>`:`<h3>${escapeText(p.goal)}</h3><div class=sub>${p.at} of ${p.days} missions complete · One per day</div><div class=bar><i style="width:${100*p.at/p.days}%"></i></div>${p.at===p.days?'<p>Journey complete · 100 bonus gold earned</p>':`<p>${escapeText(mission(p,p.at))} · ${minutesToday()} min</p><button class=primary onclick="finishMission()" ${j.lastMission===day()?'disabled':''}>${j.lastMission===day()?'Next mission tomorrow':'Complete mission'}</button>`}${p.at<p.days?'<button onclick="refineRoadmap(this)">Personalize with on-device AI</button>':''}<details><summary>Full roadmap</summary><ol>${Array.from({length:p.days},(_,i)=>'<li>'+(i<p.at?'✓ ':'')+escapeText(mission(p,i))+'</li>').join('')}</ol></details><button onclick="if(confirm('Archive this plan and keep your earned rewards?')){arch().plan=null;save();sanctuary()}">End plan</button>`}
 <div class=row><button onclick="insights()">Insights</button><button onclick="schedulePlan()">Calendar & alerts</button></div>`)
 $('#mood').selectedIndex=d.mood??1;$('#energy').selectedIndex=d.energy??1
 if(!p){$('#aimPlan').value=state.aim||'';$('#makePlan').onclick=()=>{let goal=$('#aimPlan').value.trim();if(!goal)return $('#aimPlan').focus();state.aim=goal;j.plan={goal,days:+$('#duration').value,track:j.track,at:0};save();sanctuary()}}
}
function finishMission(){
 let j=arch(),p=j.plan
 if(!p||p.at>=p.days||j.lastMission===day())return
 p.at++;j.lastMission=day()
 state.gold+=p.at===p.days?100:p.at%7===0?35:5
 rewardXP(p.at%7===0?60:25,[1,3,4,3][p.track]);sanctuary()
}
function logAttribute(a,xp){let r=record();r.growth??=[0,0,0,0,0];r.growth[a]+=xp}
function insights(n=30){
 let dates=Array.from({length:n},(_,i)=>dateBack(n-i-1)),logs=dates.map(k=>state.log[k]||{})
 let sum=k=>logs.reduce((v,r)=>v+(r[k]||0),0),xp=sum('xp'),active=logs.filter(r=>r.xp).length
 let mean=logs.slice(-7).reduce((v,r)=>v+(r.xp||0),0)/7
 let days=mean?Math.ceil((200-totalXP()%200)/mean):0,when=new Date();when.setDate(when.getDate()+days)
 let values=attrs.map((_,i)=>logs.reduce((v,r)=>v+(r.growth?.[i]||0),0))
 panel('Your progress',`<div class=row><button onclick="insights(7)">7 days</button><button onclick="insights(30)">30 days</button></div><div class=valley><small>Activity score · ${n} days</small><h2>${Math.round(active/n*100)}%</h2><p>${active} days earning XP · ${xp} XP</p></div><p>${sum('focus')} focus minutes · ${sum('habits')} habits · ${dates.reduce((v,k)=>v+(state.journal[k]||0),0)} quests</p><h3>Habit consistency</h3><div class=heat>${logs.map((r,i)=>`<button style="background:rgba(157,100,250,${Math.min(.95,.11+.24*(r.habits||0))})" aria-label="${dates[i]}, ${r.habits||0} habits" onclick="$('#heatDay').textContent='${dates[i]} · ${r.habits||0} habits'">${new Date(dates[i]).getDate()}</button>`).join('')}</div><p id=heatDay class=sub>Choose a day for details. Darker squares have fewer completions.</p><h3>Attribute XP since Version 20</h3>${values.map((v,i)=>`<div style="--c:${colors[i]}">${attrs[i]} · ${v}<div class=bar><i style="width:${100*v/Math.max(...values,1)}%"></i></div></div>`).join('<br>')}<p>${days?'Estimated next level by '+when.toLocaleDateString()+' at your last seven days’ pace.':'Earn XP this week for a level estimate.'}</p><p>${active<n/2?'Choose one short, repeatable quest for your next session.':'Try a quest for '+attrs[values.indexOf(Math.min(...values))]+' to balance your routine.'}</p>`)
}
function voiceControls(){
 let field=$('#ask input'),recognizer,bar=document.createElement('div');bar.className='row'
 bar.innerHTML='<button id=listen>Dictate</button><button id=read>Read aloud</button><button id=quiet>Stop</button>'
 $('#ask').after(bar)
 let Rec=window.SpeechRecognition||window.webkitSpeechRecognition
 $('#listen').disabled=!Rec;$('#read').disabled=!window.speechSynthesis
 $('#listen').onclick=()=>{if(!confirm('Voice recognition may send audio to your browser provider. Start microphone?'))return
 try{recognizer=new Rec();recognizer.onresult=e=>field.value=e.results[0][0].transcript.slice(0,300);recognizer.onerror=()=>field.placeholder='Voice unavailable. Type instead.';recognizer.start()}catch{field.focus()}}
 $('#read').onclick=()=>{speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance($('#chat').lastElementChild?.textContent||briefing().text))}
 let stop=()=>{window.speechSynthesis?.cancel();recognizer?.abort()}
 $('#quiet').onclick=stop;dlg.addEventListener('close',stop,{once:true})
}
const lands=[
 ['Aster',52,42,'Orin','The beacon in the castle went dark. Its keeper left a lantern with no flame.','Search the bell tower','Follow the tracks'],
 ['Elderwood',16,62,'Mira','Beneath the oldest tree, a fox guards the lantern’s lost wick.','Offer a song','Share a story'],
 ['Frostspire',27,20,'Iris','A frozen bridge holds a ray of dawn. The archivist knows how to free it.','Read the ice runes','Ask the mountain guide'],
 ['Emberfall',79,19,'Nyx','In the ash stands a sleeping phoenix. Your lantern begins to warm.','Wake the phoenix','Gather a fallen feather'],
 ['Tideglass',82,64,'Tavi','A moon prism splits your flame into five. The islands can share the light.','Give it to the ferrymen','Build a coastal beacon']]
function world(i=arch().place){
 let j=arch(),[name,x,y,npc,lore,a,b]=lands[i],req=[0,2,5,9,14][i],open=state.count>=req,here=j.place===i
 let progress=state.count-j.started,need=i+1
 panel('The five realms',`<div id=worldMap>${lands.map(([t,x,y],k)=>`<button aria-label="${t}" aria-pressed="${k===i}" style="left:${x}%;top:${y}%" onclick="world(${k})">${k+1}</button>`).join('')}</div><div class=places>${lands.map(([t],k)=>`<button onclick="world(${k})">${t}</button>`).join('')}</div><h2>${name}</h2>${!open?'<p>Unlock after '+req+' lifetime quests. You have '+state.count+'.</p>':!here?`<button class=primary onclick="arch().place=${i};save();world()">Travel here</button>`:`<p>${npc} · ${lore}</p><button onclick="treasure(${i})" ${j.found.includes(i)?'disabled':''}>${j.found.includes(i)?'Cache opened':'Search for treasure'}</button>${i===0?'<button onclick="village()">Enter 3D Village</button>':''}`}
 <h3>The last lantern · ${j.chapter}/5</h3>${j.chapter>=5?'<p>All five beacons shine. Your allies return to Aster for the festival of lights. You earned the title Keeper of Dawn.</p>':j.chapter!==i||!here?'<button onclick="world('+j.chapter+')">Continue in '+lands[j.chapter][0]+'</button>':`<p>Complete ${need} new daily quests to choose a path. ${Math.min(need,Math.max(0,progress))} / ${need} complete.</p>${[a,b].map((text,k)=>`<button class=primary onclick="choosePath(${k})" ${progress<need?'disabled':''}>${text}</button>`).join('')}`}
 <h3>Chronicle</h3>${j.choices.map((v,k)=>'<p>'+lands[k][3]+' · '+lands[k][5+v]+' · '+(v?'Trusted guide · 2 crystals':'Loyal ally · 2 essence')+'</p>').join('')||'<p>Choose your first path to earn an ally.</p>'}<p>World event · ${['Starlight','Harvest','Mist'][dailyIndex()%3]} · Finish 3 quests today for a cache.</p><button onclick="eventPrize()" ${j.event===day()||(state.journal[day()]||0)<3?'disabled':''}>${j.event===day()?'Collected':'Collect event reward'}</button>`)
 dlg.className='economy'
}
function eventPrize(){let j=arch();if(j.event===day()||(state.journal[day()]||0)<3)return;j.event=day();purse().bag[[1,6,4][dailyIndex()%3]]+=3;render();world()}
function treasure(i){let j=arch();if(j.place!==i||j.found.includes(i)||state.count<[0,2,5,9,14][i])return;j.found.push(i);state.gold+=10*(i+1);render();world()}
function choosePath(k){
 let j=arch();if(j.chapter>=5||j.place!==j.chapter||state.count-j.started<j.chapter+1)return
 j.choices.push(k);j.chapter++;j.started=state.count;purse().bag[k?1:4]+=2;state.gold+=j.chapter===5?150:30;render();world()
}
function schedulePlan(){
 let j=arch()
 panel('Calendar & reminders',`<p>Choose a local start time. Your calendar app can remind you ten minutes before each session.</p><label>First session<input type=datetime-local id=when></label><label>Plan<select id=series><option value=1>Today’s focus session</option><option value=7>Seven daily sessions</option>${j.plan&&j.plan.days>j.plan.at?'<option value=plan>Remaining roadmap missions</option>':''}</select></label><label class=option><input type=checkbox id=privateTitle checked>Use private event titles</label><button class=primary id=ics>Export calendar (.ics)</button><p class=sub>Import the file into Apple Calendar, Google Calendar or Outlook. Removing private titles includes goal text in the file.</p><button onclick="mobile()">Steps, installation & notifications</button>`)
 let next=new Date(Date.now()+3600000);next.setMinutes(0,0,0)
 $('#when').value=new Date(+next-next.getTimezoneOffset()*60000).toISOString().slice(0,16)
 $('#ics').onclick=()=>{
 let start=new Date($('#when').value);if(!Number.isFinite(+start))return $('#when').focus()
 let file=calendarFile(start,$('#series').value,$('#privateTitle').checked)
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([file],{type:'text/calendar;charset=utf-8'}));a.download='Ascend.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000)
 }
}
function calendarFile(start,mode,privacy){
 let p=arch().plan,n=mode==='plan'?p.days-p.at:+mode,stamp=d=>d.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
 let lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Aster//ASCEND 20//EN']
 for(let i=0;i<n;i++){
 let d=new Date(start);d.setDate(d.getDate()+i)
 let title=privacy?'ASCEND focus':mode==='plan'?mission(p,p.at+i):state.aim||'Focus'
 lines.push('BEGIN:VEVENT','UID:'+crypto.randomUUID()+'@ascend','DTSTAMP:'+stamp(new Date()),'DTSTART:'+stamp(d),'DTEND:'+stamp(new Date(+d+minutesToday()*60000)),'SUMMARY:'+title.replace(/[\r\n]/g,' ').replace(/[,;\\]/g,m=>'\\'+m),'BEGIN:VALARM','TRIGGER:-PT10M','ACTION:DISPLAY','DESCRIPTION:Focus reminder','END:VALARM','END:VEVENT')
 }
 return [...lines,'END:VCALENDAR',''].join('\r\n')
}
function hub(){
 panel('Adventure guide',`<p>Welcome to ASCEND. Start small, complete a real activity and tap its circle to collect XP.</p><div class=places><button class=primary onclick="profileSetup()">Set up my hero</button><button onclick="sanctuary()">Dragon Sanctuary</button><button onclick="insights()">Insights</button><button onclick="world()">Campaign</button><button onclick="schedulePlan()">Calendar</button><button onclick="mobile()">Mobile</button><button onclick="account()">Account & backups</button></div><h3>How progress works</h3><p>Tap any quest title to change it. Daily quests reset at local midnight. Every 200 XP earns a level. Buy a reward with gold or save it for your estate.</p><p>Use the 2D map or the optional 3D village. Choose simple mode in preferences to hide the extra dashboard controls.</p><p class=sub>Only your chosen alias and selected scores appear in social features. Use backup files privately. Your journal and check-ins are part of your synced save.</p>`)
}
function quickStart(){
 let actions={focus:focusView,plan:sanctuary,world,habits,calendar:schedulePlan}
 let route=location.hash.slice(1)
 if(Object.hasOwn(actions,route)){history.replaceState(null,'',location.pathname);actions[route]()}
}
window.addEventListener('hashchange',()=>{if(ready)quickStart()})
async function refineRoadmap(button){
 let j=arch(),p=j.plan
 if(!p)return
 button.disabled=true;button.textContent='Checking on-device AI…'
 let model
 try{
 if(!window.LanguageModel||await LanguageModel.availability()!=='available')throw Error()
 model=await LanguageModel.create()
 let days=p.days-p.at
 let result=await model.prompt('Create exactly '+days+' progressive daily activities toward the goal '+JSON.stringify(p.goal)+'. Each takes '+j.minutes+' min. Preferences: '+JSON.stringify(j.note)+'. Each seventh day should be a small demonstration. Return one short plain line per day, no numbering, bullets or introduction.')
 let items=result.trim().split(/\n+/).map(x=>x.trim().slice(0,95)).filter(Boolean)
 if(items.length!==days||arch().plan!==p||!button.isConnected)throw Error()
 p.steps=Array.from({length:p.days},(_,i)=>i<p.at?mission(p,i).slice(0,95):items[i-p.at])
 save();sanctuary()
 }catch{button.textContent='Guided plan active · AI unavailable'}finally{model?.destroy()}
}
