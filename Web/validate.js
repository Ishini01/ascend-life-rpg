function validHero(s){
 const num=(n,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=0&&n<=max
 const str=(v,n)=>typeof v==='string'&&v.length<=n
 const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)
 const list=(v,f)=>Array.isArray(v)&&v.every(f)
 const vec=(v,len,max)=>list(v,n=>num(n,max))&&v.length===len
 const date=v=>v==null||str(v,40)
 const map=(v,f)=>obj(v)&&Object.entries(v).every(([k,value])=>date(k)&&!['constructor','prototype','__proto__'].includes(k)&&f(value))
 if(!obj(s)||!str(s.name,60)||!vec(s.stats,5)||!num(s.gold)||!num(s.count)||!num(s.spent))return false
 if(!list(s.quests,q=>Array.isArray(q)&&str(q[0],200)&&num(q[1],4)&&num(q[2],10000)&&q[2]%5===0&&date(q[3])))return false
 if(!list(s.rewards,q=>Array.isArray(q)&&str(q[0],200)&&num(q[1],10000)))return false
 for(let k of ['wins','days','bond','cycles'])if(k in s&&!num(s[k]))return false
 for(let k of ['last','fed','trained','chest','careDay'])if(!date(s[k]))return false
 if(!['Warden','Sage','Mystic'].includes(s.role)||!num(s.dye,3)||!vec(s.skills,3,3)||![-1,0,1,2].includes(s.gear)||!str(s.pet,80))return false
 if(!map(s.journal,n=>num(n))||!map(s.entries||{},t=>str(t,5000)))return false
 if(!map(s.log||{},r=>obj(r)&&['xp','focus','habits','steps'].every(k=>!(k in r)||num(r[k]))))return false
 if(!list(s.routines||[],h=>obj(h)&&str(h.name,150)&&list(h.days,d=>num(d,6))&&num(h.count)&&date(h.last)))return false
 if(s.boss&&(!str(s.boss.goal,200)||!list(s.boss.tasks,t=>str(t,800))||!num(s.boss.at,s.boss.tasks.length-1)))return false
 if(s.session&&(!num(s.session.minutes,60)||!num(s.session.end)||(!s.session.end&&!num(s.session.remaining))))return false
 if(s.clears&&!vec(s.clears,5))return false
 if(s.run&&(!num(s.run.id,4)||!num(s.run.rooms,[3,4,5,7,10][s.run.id])||!num(s.run.bonus)))return false
 if(!list(s.guardians||[],i=>num(i,3))||s.banner!=null&&!num(s.banner,3))return false
 if(s.journey!==undefined){
 let j=s.journey
 if(!obj(j)||!num(j.chapter,5)||!num(j.started)||!num(j.place,4)||!num(j.track,3)||!num(j.tone,2)||!str(j.note,300)||![5,10,15,20,30,45,60].includes(j.minutes))return false
 if(!list(j.settings,v=>['contrast','large','plain','still'].includes(v))||!list(j.found,n=>num(n,4))||!list(j.choices,n=>num(n,1))||j.choices.length!==j.chapter)return false
 if(j.plan?.steps&&(!list(j.plan.steps,v=>str(v,95))||j.plan.steps.length!==j.plan.days))return false
 if(j.plan&&(![7,14,30].includes(j.plan.days)||!num(j.plan.at,j.plan.days)||!str(j.plan.goal,44)||!num(j.plan.track,3)))return false
 }
 if(!map(s.log||{},r=>(!r.growth||vec(r.growth,5))&&['energy','mood'].every(k=>!(k in r)||num(r[k],2))))return false
 if(s.estate!==undefined){
 let e=s.estate
 if(!obj(e)||!vec(e.bag,13)||!vec(e.town,4,3)||!vec(e.kit,3,4)||!num(e.income)||!num(e.boost))return false
 if(!list(e.plots,p=>p===null||obj(p)&&num(p.seed,1)&&num(p.end))||e.plots.length!==4)return false
 if(!list(e.contracts,n=>num(n))||!list(e.tokens,t=>str(t,80)))return false
 }
 return s.relic==null||[-1,0,1,2,3,4].includes(s.relic)
}
