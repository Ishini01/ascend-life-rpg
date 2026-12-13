const goods=['Iron','Crystal','Scroll','Wood','Essence','Moonmint','Starfruit','Gem','Dragon scale','Guild token','Mint seed','Star seed','Potion']
const holdings=['Farmhouse','Blacksmith','Library','Treasury']
const projects=['One more plot and +1 harvest','Raise the crafting level cap','+2 XP per quest','+1 gold per quest']
const plans=['Moonsteel armor','Scholar’s ring','Legendary mantle','Focus potion']
function purse(s=state){
return s.estate??={bag:[1,1,0,2,0,0,0,0,0,0,2,0,0],town:[0,0,0,0],kit:[0,0,0],plots:[null,null,null,null],income:0,boost:0,contracts:[],tokens:[]}
}
function craftXP(){let e=purse();return e.town[2]*2+e.kit[1]*3+e.kit[2]*6+(e.boost?20:0)}
function craftGold(){let e=purse();return e.town[3]+e.kit[0]*2+e.kit[2]*3}
function gather(q){
let e=purse(),i=/\b(read|reading|book|pages)\b/i.test(q[0])?2:[0,1,5,3,4][q[1]]
e.bag[i]++;if(e.boost)e.boost--
if(state.count%10===0)e.bag[7]++
return ' · +1 '+goods[i]+(state.count%10===0?' · +1 Gem':'')
}
function dailyIndex(){let d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)}
function price(i){return [5,7,8,4,7,4,11][i]+(dailyIndex()*(i%4+1)+i)%5}
function recipe(i){
let n=(purse().kit[i]||0)+1
return [{0:2*n,3:n},{1:2*n,2:n},{4:n,6:n,7:n,8:n},{4:1,5:2}][i]
}
function projectCost(i){let n=purse().town[i]+1;return {3:n,0:n,gold:10*n}}
function enough(cost){return Object.entries(cost).every(([k,n])=>(k==='gold'?state.gold:purse().bag[k])>=n)}
function costLabel(cost){return Object.entries(cost).map(([k,n])=>n+' '+(goods[k]||k)).join(' · ')}
function spend(cost){if(!enough(cost))return false;for(let [k,n] of Object.entries(cost))if(k==='gold')state.gold-=n;else purse().bag[k]-=n;return true}
function tier(){return purse().town.reduce((a,b)=>a+b,0)}
function econDo(act,i){
let e=purse(),b=e.bag,n=price(i),today=dailyIndex(),msg=''
if(act==='plant'){
 let seed=Number($('#crop').value)
 if(e.plots[i]||i>e.town[0]||!b[10+seed]||seed&&tier()<2)return
 b[10+seed]--;e.plots[i]={seed,end:Date.now()+(seed?1800000:300000)};msg='Planted '+goods[seed+5]
}else if(act==='harvest'){
 let p=e.plots[i];if(!p||Date.now()<p.end)return
 let qty=2+e.town[0];b[5+p.seed]+=qty;e.plots[i]=null;msg='Harvested '+qty+' '+goods[p.seed+5]
}else if(act==='build'){
 if(e.town[i]>=3||!spend(projectCost(i)))return
 e.town[i]++;msg=holdings[i]+' · Level '+e.town[i]
}else if(act==='craft'){
 if(i<3&&e.kit[i]>=1+e.town[1]||i===2&&(tier()<4||!state.clears.some(Boolean))||!spend(recipe(i)))return
 if(i===3)b[12]++;else e.kit[i]++
 msg=plans[i]+' crafted'
}else if(act==='drink'){
 if(!b[12])return;b[12]--;e.boost+=3;msg='+20 XP for the next three quests'
}else if(act==='buy'){
 if(i===11&&tier()<2||!spend({gold:i===10?4:i===11?12:n+4}))return
 b[i]++;msg='Purchased '+goods[i]
}else if(act==='sell'){
 if(!b[i])return;b[i]--;e.income+=n;state.gold+=n;msg='Sold '+goods[i]+' for '+n+' gold'
}else if(act==='contract'){
 if(i!==today%7||e.contracts.includes(today)||!spend({[i]:2}))return
 let gain=n*2+15;state.gold+=gain;e.income+=gain;e.contracts.push(today);msg='Contract complete · +'+gain+' gold'
}else if(act==='exchange'){
 if(!spend({9:1}))return;b[7]++;msg='Exchanged a guild token for a gem'
}else return
render();estate(econTab,msg)
}
let econTab=0
function estate(tab=0,msg=''){
econTab=tab
let e=purse(),b=e.bag,rank=tier(),idx=dailyIndex()%7
let button=(act,i,label,ok=true)=>`<button class=primary onclick="econDo('${act}',${i})" ${ok?'':'disabled'}>${label}</button>`
let row=(title,desc,actions)=>`<div class=quest><div class=text><b>${title}</b><div class=sub>${desc}</div></div>${actions}</div>`
let content=''
if(tab===0){
 content='<h2>Estate · Level '+rank+'</h2><p class=sub>Two building levels open the Starfruit Orchard. Four open the Dragon Forge. Each building has three levels.</p>'
 holdings.forEach((name,i)=>{let k=e.town[i],cost=projectCost(i);content+=row(icon(['castle','shield','book-open','coins'][i])+' '+name+' · '+k,projects[i]+' per level'+(k===3?'':'<br>'+costLabel(cost)),k===3?'Max':button('build',i,k?'Upgrade':'Build',enough(cost)))})
 content+='<p>Earn resources from quests</p><p class=sub>Strength → Iron · Intellect → Crystal · Reading → Scroll · Vitality → Moonmint · Discipline → Wood · Spirit → Essence. Each habit gives Wood. Every tenth quest gives a Gem. Dungeon loot includes a Dragon scale. Contribute to a completed guild challenge and open Social Realm before the next round for a token.</p>'+button('exchange',0,'Trade 1 guild token for 1 gem',b[9]>0)
}
if(tab===1){
 content='<h2>Moonlit fields</h2><p class=sub>Crops grow while you’re away. Each plot yields '+(2+e.town[0])+' items. Buy seeds here or at market.</p><label>Plant variety<select id=crop><option value=0>Moonmint · 5 min · '+b[10]+' seeds</option><option value=1 '+(rank<2?'disabled':'')+'>Starfruit · 30 min · '+(rank<2?'Estate level 2':b[11]+' seeds')+'</option></select></label><div class=row>'+button('buy',10,'Mint seed · 4 gold',state.gold>=4)+button('buy',11,'Star seed · 12 gold',rank>=2&&state.gold>=12)+'</div>'
 e.plots.forEach((p,i)=>{let ripe=p&&p.end<=Date.now();content+=row('Plot '+(i+1),p?goods[p.seed+5]+' · <span data-end="'+p.end+'">'+(ripe?'Ready':'Growing')+'</span>':i<=e.town[0]?'Fallow':'Requires Farmhouse '+i,i>e.town[0]?'Locked':p?button('harvest',i,'Harvest',ripe):button('plant',i,'Plant',b[10]>0))})
}
if(tab===2){
 content='<h2>Workshop</h2><p class=sub>Equipment activates automatically. Blacksmith level allows upgrades up to level '+(1+e.town[1])+'.</p>'
 plans.forEach((name,i)=>{let cost=recipe(i),locked=i===2&&(rank<4||!state.clears.some(Boolean)),max=i<3&&e.kit[i]>=1+e.town[1]
 content+=row(name+(i<3?' · Lv '+e.kit[i]:''),['+2 gold','+3 XP','+6 XP and +3 gold','+20 XP for three quests'][i]+(i<3?' per level per quest':'')+'<br>'+(locked?'Discover by clearing a dungeon and reaching estate level 4':max?'At current cap':costLabel(cost)),button('craft',i,i<3&&e.kit[i]?'Upgrade':'Craft',!locked&&!max&&enough(cost)))})
 content+=row('Potions · '+b[12],e.boost+' boosted quests left',button('drink',0,'Drink',b[12]>0))
}
if(tab===3){
 let done=e.contracts.includes(dailyIndex())
 content='<h2>Merchant square</h2><p class=sub>Prices are in gold and change at local midnight. Buy or sell one unit at a time.</p>'+row('Daily contract · 2 '+goods[idx],'Earn '+(2*price(idx)+15)+' gold',button('contract',idx,done?'Delivered':'Deliver',!done&&b[idx]>=2))
 for(let i of [0,1,2,3,4,5,6,10,11]){
 let buy=i===10?4:i===11?12:price(i)+4
 content+=row(goods[i]+' × '+b[i],i===11&&rank<2?'Orchard locked':'',button('buy',i,'Buy '+buy,state.gold>=buy&&(i!==11||rank>=2))+(i<7?button('sell',i,'Sell '+price(i),b[i]>0):''))}
}
if(tab===4)content='<div id=tradeDesk>Loading friend offers…</div>'
let scroll=$('#estate')?dlg.scrollTop:0
panel('Kingdom economy',`<div id=estate><div class=valley><small>Aster · Level ${rank}</small><h2>${state.gold} gold</h2><p>${e.income} earned at market</p></div><div class=stock>${goods.map((name,i)=>'<span>'+name+' <b>'+b[i]+'</b></span>').join('')}</div><div class=shops>${['Estate','Farm','Craft','Market','Trade'].map((name,i)=>`<button class="${tab===i?'active':''}" onclick="estate(${i})">${name}</button>`).join('')}</div><div role=status>${msg}</div>${content}</div>`)
dlg.className='economy';dlg.scrollTop=scroll
if(tab===4)tradeDesk()
cropClock()
}
function cropClock(){
if(!dlg.open||!$('#crop'))return
let select=$('#crop')
for(let el of dlg.querySelectorAll('[data-end]')){
 let sec=Math.max(0,Math.ceil((Number(el.dataset.end)-Date.now())/1000))
 el.textContent=sec?Math.floor(sec/60)+'m '+sec%60+'s':'Ready'
 el.closest('.quest').querySelector('button').disabled=!!sec
}
for(let el of dlg.querySelectorAll('button[onclick*="plant"]'))el.disabled=!purse().bag[10+Number(select.value)]
select.onchange=cropClock
}
setInterval(cropClock,1000)
let trading=false
async function tradeDesk(action='offers',extra={}){
 let box=$('#tradeDesk');if(!box)return;if(trading){box.textContent='A trade is pending. Reopen Trade to refresh.';return}
 trading=true
 const call=(action,opts={})=>api('realm',{method:'POST',headers:{'Content-Type':'application/json','X-Ascend-User':identity.user},body:JSON.stringify({action,...opts})})
 try{
 if(busy||conflict||JSON.stringify(state)!==base){await sync();if(busy||conflict||JSON.stringify(state)!==base)throw Error('Finish syncing both saves before trading.')}
 let profile=await call('view')
 if(!profile.active||profile.friends.length<2){box.textContent='Connect with an accepted friend in Social Realm to trade materials.';return}
 if(!box.isConnected)return
 let data=await call(action,extra)
 if(data.message){box.querySelector('.feedback').textContent=data.message;return}
 let cloudRow=await api('progress')
 if(cloudRow.revision>revision&&JSON.stringify(state)===base)adopt(cloudRow)
 if(!box.isConnected)return
 let options=goods.slice(0,7).map((name,i)=>'<option value="'+i+'">'+name+'</option>').join('')
 let peers=profile.friends.filter(f=>f.pid!==profile.self)
 box.innerHTML='<h2>Friend exchange</h2><p class=sub>Swap one item for another. Offers do not reserve inventory. Both players need synced materials at acceptance.</p><label>Friend<select id=peer>'+peers.map(p=>'<option value="'+p.pid+'">'+escapeText(p.alias)+'</option>').join('')+'</select></label><label>Give one<select id=give>'+options+'</select></label><label>Receive one<select id=want>'+options+'</select></label><div class=row><button class=primary id=offer>Make offer</button><button onclick="estate(4)">Refresh</button></div><p class=feedback role=status></p>'
 $('#want').selectedIndex=1
 $('#offer').onclick=()=>tradeDesk('offer',{id:$('#peer').value,give:+$('#give').value,want:+$('#want').value})
 box.querySelector('.feedback').textContent=action==='swap'?'Trade completed':action==='offer'?'Offer sent':action==='cancelTrade'?'Offer closed':''
 for(let t of data.offers){
 let incoming=t.taker===profile.self,peer=peers.find(f=>f.pid===(incoming?t.giver:t.taker))
 if(!peer)continue
 let row=document.createElement('div');row.className='quest'
 row.innerHTML='<div class=text>'+escapeText(peer.alias)+' · '+(incoming?'Incoming':'Sent')+'<div class=sub>Give '+goods[incoming?t.want:t.give]+' · Receive '+goods[incoming?t.give:t.want]+'</div></div>'+(incoming?'<button class=primary>Accept</button>':'')+'<button class=cancel>'+(incoming?'Decline':'Cancel')+'</button>'
 if(incoming)row.querySelector('.primary').onclick=()=>tradeDesk('swap',{id:t.tid})
 row.querySelector('.cancel').onclick=()=>tradeDesk('cancelTrade',{id:t.tid});box.append(row)
 }
 let counts=dlg.querySelectorAll('.stock b');purse().bag.forEach((n,i)=>counts[i].textContent=n)
 }catch(err){box.textContent='Check your connection and sync status, then reopen Trade.'}finally{trading=false}
}
