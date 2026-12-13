import json,base64,pathlib
P=pathlib.Path
download="""function downloadSave(){
let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(state)],{type:'application/json'}));a.download='Ascend-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
"""
s=P('Ascend.html').read_text().replace('function cloud(){',download+'function cloud(){')
s=s.replace("JSON.parse(localStorage.ascend||'null')||",'').replace('function save(){localStorage.ascend=JSON.stringify(state)}','').replace('onclick="cloud()">Cloud saves','id=account onclick="account()">Account').replace('render();let today=day();',P('sync.js').read_text()+'\nlet today=day();').replace('if(day()!=today)','if(ready&&day()!=today)').replace('Saved in this browser and included in any cloud snapshot you create.','Synced to your private account.')
s=s[:s.index('function cloud()')]+s[s.index('function sky()'):]
s=s.replace("if(location.protocol!='file:'&&navigator.serviceWorker)navigator.serviceWorker.register('./sw.js')",'')
s=s.replace('function render(){','function render(){').replace('if(page>=3)',"""if(ready)statusText(conflict?'Resolve saves':JSON.stringify(state)===base?'Synced ✓':'Saving…')
if(page>=3)""")
from expand import expand
s=expand(s,P).replace('let identity,cacheKey',P('social.js').read_text()+'\nlet identity,cacheKey').replace('<button onclick="mobile()">Mobile</button>','<button onclick="mobile()">Mobile</button><button class="socialLink" onclick="social()">Social Realm</button>').replace('let identity,cacheKey',P('validate.js').read_text()+'\nlet identity,cacheKey')
s=s.replace('aria-label="Complete quest"', 'aria-label="Complete quest"').replace("$('#list').append(el)", "if(!page){let btn=el.querySelector('.tick');btn.setAttribute('aria-label',(checked?'Completed ':'Complete ')+title);btn.setAttribute('aria-pressed',String(checked))}$('#list').append(el)")
s=s.replace('function tick(){','function tick(){').replace('setInterval(tick,500)','setInterval(()=>{if(state.session||document.querySelector("#clockBadge")?.textContent!=="Focus")tick()},1000)')

s=s.replace('let identity,cacheKey',P('economy.js').read_text()+'\nlet identity,cacheKey').replace('VALLEY',base64.b64encode(P('estate.webp').read_bytes()).decode())
s=s.replace('<button class="socialLink"', '<button onclick="estate()">Economy</button><button class="socialLink"')
s=s.replace('s.count++;render()', 's.count++;let drops=gather(q);render()').replace("+gold+' gold')","+gold+' gold'+drops)")
s=s.replace('5*s.skills[0]+relicXP()', '5*s.skills[0]+relicXP()+craftXP()').replace('bondBonus()+5*','bondBonus()+craftGold()+5*')
s=s.replace('record().habits++;','record().habits++;purse().bag[3]++;').replace('state.gold+=n;state.run=null','purse().bag[8]++;state.gold+=n;state.run=null')
from release import release
s=release(s,P).replace('<script>', '<script>'+P('access.js').read_text()+'\n',1)

js=P('trade.mjs').read_text()+P('validate.js').read_text()+P('worker.mjs').read_text()+P('push.js').read_text()+P('social.mjs').read_text()+'\nconst html='+json.dumps(s)+',manifest='+json.dumps(P('manifest.webmanifest').read_text())+',images='+json.dumps({'/'+str(n)+'.png':base64.b64encode(P(str(n)+'.png').read_bytes()).decode() for n in [192,512]})
js+=';const welcome='+json.dumps(P('welcome.html').read_text())+',chart='+json.dumps(base64.b64encode(P('map.webp').read_bytes()).decode())
P("dist/server").mkdir(parents=True,exist_ok=True)
P('dist/server/index.js').write_text(js)
with P('dist/server/index.js').open('a') as f:f.write(';const assets='+json.dumps({'/three.js':P('three.min.js').read_text(),'/offline.js':P('offline.js').read_text(),'/supabase.js':P('node_modules/@supabase/supabase-js/dist/umd/supabase.js').read_text(),'/login.js':P('login.js').read_text()}))

with P('dist/server/index.js').open('a') as f:f.write(';const signin='+json.dumps(P('signin.html').read_text()))
