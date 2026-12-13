def release(s,P):
 s=s.replace('</style>',P('ultimate.css').read_text()+'</style>').replace('let identity,cacheKey',P('ultimate.js').read_text()+'\nlet identity,cacheKey')
 s=s.replace('function render(){','function render(){applyPrefs();').replace('<div class=grid>','''<div class=launch><button onclick="sanctuary()">Dragon Sanctuary</button><button onclick="world()">World map</button><button onclick="insights()">Insights</button><button onclick="schedulePlan()">Calendar</button><button onclick="hub()">Guide & settings</button></div><div class=grid>''')
 s=s.replace("if(ready)statusText",'''if(ready&&!state.journey?.enrolled&&!state.count&&page===0)$('article').insertAdjacentHTML('afterbegin','<div class=quest><div class=text>New to Aster? Choose a goal and set your own pace.</div><button class=primary onclick="profileSetup()">Get started</button></div>')
if(ready)statusText''')
 s=s.replace('record().xp+=xp;', 'record().xp+=xp;logAttribute(q[1],xp);').replace('record().xp+=n;', 'record().xp+=n;logAttribute(a,n);')
 s=s.replace("let m=recent>=21?30:recent>=7?15:5", "let m=state.journey?minutesToday():recent>=21?30:recent>=7?15:5")
 s=s.replace("let history=[],chat=", "voiceControls();let history=[],chat=").replace("Keep it short. '+brief.text","Keep it short. Tone: '+tones[arch().tone]+'. Preferences: '+arch().note+'. '+brief.text")
 s=s.replace("return [fallback,'Guided']", """return [[ 'One small step is enough. ', 'Next action: ', 'A tiny quest awaits! '][arch().tone]+fallback,'Guided']""")
 s=s.replace("still=window.matchMedia", "still=document.body.classList.contains('still')||window.matchMedia")
 s=s.replace('ready=true;render();stepLink();sync()', 'ready=true;render();stepLink();quickStart();sync()')
 return s
