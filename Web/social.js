let realmTab=0,realmBusy=false
async function social(action='view',id=''){
 if(guest)return account();if(realmBusy)return
 if(!dlg.open||!$('#hall'))panel('Social Realm','<div id=hall></div>')
 let hall=$('#hall')
 if(action==='leave'&&!confirm('Leave this guild? If you are captain this disbands it for all members.'))return
 if(action==='delete'&&!confirm('Remove your social profile, connections and any guild you lead? Your personal hero save stays intact.'))return
 if(['remove','kick','next','rotate','rotateGuild'].includes(action)&&!confirm({remove:'Remove this connection?',kick:'Remove this guild member?',next:'Start a new round with all scores at zero?',rotate:'Replace your friend code?',rotateGuild:'Replace the guild invitation code?'}[action]))return
 let field=hall.querySelector('input'),value=field?.value.trim()||''
 if(['join','request'].includes(action))id=(action==='join'?hall.querySelector('#joinCode').value.trim():value).toLowerCase()
 let goal=Number(hall.querySelector('select')?.value||10)
 realmBusy=true
 hall.setAttribute('aria-busy','true')
 if(!hall.innerHTML)hall.textContent='Opening the hall…'
 try{
 let data=await api('realm',{method:'POST',headers:{'Content-Type':'application/json','X-Ascend-User':identity.user},body:JSON.stringify({action,id,name:value,goal})})
 if(!hall.isConnected)return
 if(data.message){hall.querySelector('.msg').textContent=data.message;return}
 let btn=(title,act,key='',style='')=>`<button class="${style}" data-act="${act}" data-key="${key}">${title}</button>`
 let fieldHTML=title=>`<label>${title}<input maxlength=26 autocomplete=off></label>`
 let code=(label,token,rotate)=>`<div class=pass><small>${label}</small><code>${token}</code><div class=row>${btn('Copy','copy',token)}${btn('Replace',rotate)}</div></div>`
 let goals='<label>Quests per round<select><option>10</option><option>25</option><option>50</option></select></label>'
 let out=''
 if(!data.active){
 realmTab=0
 out=`<div class=portal><small>Social Realm</small><h2>Join the fellowship</h2></div><p>Choose a name for this realm. Friend requests show your alias. Accepted friends see your lifetime XP. Guildmates see your alias and quest count for the round.</p><p class=sub>Journal entries, email, quest titles and health records stay private. Codes work only for people who already have site access.</p>${fieldHTML('Display name')}${btn('Create social profile','start','','primary')}`
 }else{
 let {self,token,pending,friends,guild:g}=data
 if(g&&g.members.reduce((n,m)=>n+m.score,0)>=g.goal&&g.members.some(m=>m.pid===self&&m.score>0)){
 let key=g.gid+'-'+g.round,e=purse()
 if(!e.tokens.includes(key)){e.tokens.push(key);e.bag[9]++;save();out+='<p>Challenge complete · +1 guild token</p>'}
 }
 let board=(rows,team)=>rows.map((r,i)=>`<div class=rank><small>${i+1}</small><div class=text>${escapeText(r.alias)}${r.pid===self?' · You':''}<div class=gain>${team?r.score+' quests':r.xp+' XP'}</div></div>${r.pid===self?'':team?g.invite?btn('Remove','kick',r.pid):'':btn('Remove','remove',r.pid)}</div>`).join('')
 out='<div class=row>'+btn('Friends','tab','0',realmTab===0?'active':'')+btn('Guild','tab','1',realmTab===1?'active':'')+btn('Refresh','view')+'</div>'
 if(!realmTab){
 out+=code('Your friend code',token,'rotate')+'<p class=sub>Only site visitors can use a code. Accept a request to share lifetime XP.</p>'+fieldHTML('Friend code')+btn('Send request','request','','primary')
 if(pending.length)out+='<h3>Requests</h3>'+pending.map(r=>`<div class=rank><div class=text>${escapeText(r.alias)} · ${r.incoming?'Incoming':'Sent'}</div>${r.incoming?btn('Accept','accept',r.pid):''}${btn(r.incoming?'Decline':'Cancel','remove',r.pid)}</div>`).join('')
 out+='<h3>Friend leaderboard</h3>'+board(friends,false)+btn('Delete social profile','delete')
 }else if(!g){
 out+='<h3>Start a guild</h3>'+fieldHTML('Guild name')+goals+btn('Create guild','create','','primary')+'<h3>Have a guild code?</h3><label>Guild code<input id=joinCode maxlength=20 autocomplete=off></label>'+btn('Join guild','join')
 }else{
 let n=g.members.reduce((a,r)=>a+r.score,0)
 out+=`<div class=portal><small>Round ${g.round} · ${g.members.length} members</small><h2>${escapeText(g.title)}</h2><p>${n>=g.goal?'✦ Challenge complete':n+' / '+g.goal+' quests'}</p><div class=bar><i style="width:${Math.min(100,n/g.goal*100)}%"></i></div></div><p class=sub>Every synced quest after joining counts. Only current members contribute. Refresh after syncing to see the latest scores.</p>`
 if(g.invite)out+=code('Guild invitation',g.invite,'rotateGuild')
 out+='<h3>Guild leaderboard</h3>'+board(g.members,true)
 if(n>=g.goal&&g.invite)out+=goals+btn('Start next round','next','','primary')
 out+=btn(g.invite?'Disband guild':'Leave guild','leave')
 }
 }
 hall.innerHTML=out+'<p class=msg role=status></p>'
 if(action==='request')hall.querySelector('.msg').textContent='Request sent.'
 hall.onclick=async e=>{
 let b=e.target.closest('button');if(!b||realmBusy)return
 let {act,key}=b.dataset
 if(act==='copy'){try{await navigator.clipboard.writeText(key);b.textContent='Copied'}catch{b.textContent='Select code above'}return}
 if(act==='tab'){realmTab=Number(key);act='view'}
 social(act,key)
 }
 }catch{
 hall.innerHTML='<p>Social Realm requires an online connection. Check your connection and try again.</p><button onclick="social()">Retry</button>'
 }finally{realmBusy=false;hall.removeAttribute('aria-busy')}
}
