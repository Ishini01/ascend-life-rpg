def expand(s,P):
 s=s.replace('</style>',P('style.css').read_text()+'</style>').replace('let identity,cacheKey',P('village.js').read_text()+P('legend.js').read_text()+'\nlet identity,cacheKey')
 s=s.replace('<button class=explore','<div class=adventure><button onclick="village()">3D Village</button><button onclick="coach()">Dragon coach</button><button onclick="legends()">Legends</button><button onclick="mobile()">Mobile</button></div><button class=explore')
 s=s.replace('level=1+Math.floor(x/200)','level=1+Math.floor(cycleXP()/200)').replace('${s.role} · ✦','${s.role}${s.cycles?" · Rebirth "+Number(s.cycles):""} · ✦')
 s=s.replace('5*s.skills[0]+relicXP()','5*s.skills[0]+relicXP()+(s.role===s.evolved?5:0)').replace('bondBonus()+','bondBonus()+5*(s.cycles||0)+(s.guardians?.length||0)+')
 s=s.replace('next+1','next+1-99*(s.cycles||0)').replace('Math.floor((old+n)/200)+1','Math.floor(cycleXP()/200)+1')
 return s
