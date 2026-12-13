async function village(){
panel('Aster Village','<div id=land><p>Opening the gates…</p></div><div class=places></div><p id=guide>Tap the path to walk or use the arrow keys. Tap a resident or choose a destination.</p><button id=weather>Weather</button>')
dlg.className='village'
let box=$('#land'),places=$('.places'),guide=$('#guide')
let locs=[['Guild',-6,-2,'Mira','The guild board holds today’s quests.'],['Market',6,-2,'Tavi','Trade your gold for a reward.'],['Castle',0,-7,'Orin','Choose a roof and banner for your keep.'],['Portal',6,5,'Nyx','A dungeon awaits you.'],['Library',-6,5,'Iris','Tell your dragon what you want to learn.']]
function visit(i){
let [place,,,name,speech]=locs[i]
guide.innerHTML='<b>'+name+'</b> · '+speech+'<button class=primary>Open '+place+'</button>'
guide.querySelector('button').onclick=()=>{dlg.close();if(i===2)decorate();else if(i===4)coach();else{page=[0,1,0,5][i];render()}}
}
places.innerHTML=locs.map(([n],i)=>'<button>'+n+'</button>').join('')
let destination
Array.from(places.children).forEach((b,i)=>b.onclick=()=>{destination?.(locs[i][1],locs[i][2]+1.8);visit(i)})
let weather=0;function autoWeather(){return Math.floor(Date.now()/300000)%3===0?1:[3,2,1,2][season()]}
function climate(){
let label=['Seasonal','Clear','Rain','Snow'][weather]
$('#weather').textContent='Weather · '+label
return weather||autoWeather()
}
$('#weather').onclick=()=>{weather=(weather+1)%4;climate()}
climate()
try{
if(!window.THREE)await new Promise((resolve,reject)=>{let tag=document.createElement('script');tag.src='/three.js';tag.onload=resolve;tag.onerror=reject;document.head.append(tag)})
if(!box.isConnected||!dlg.open)return
const light=innerWidth<700,still=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const T=THREE,renderer=new T.WebGLRenderer({antialias:!light,powerPreference:'low-power'}),scene=new T.Scene(),camera=new T.PerspectiveCamera(43,1,.1,110)
renderer.setPixelRatio(Math.min(light?1.25:1.75,devicePixelRatio));box.replaceChildren(renderer.domElement)
scene.background=new T.Color(0x22183e);scene.fog=new T.FogExp2(0x302652,.026)
scene.add(new T.HemisphereLight(0xe5d7ff,0x664777,2))
let sun=new T.DirectionalLight(0xffcc9a,2);sun.position.set(8,16,5);scene.add(sun)
const cube=new T.BoxGeometry(),cone=new T.ConeGeometry(1,1,7),orb=new T.IcosahedronGeometry(1,1),mats=new Map()
function shape(parent,g,color,x,y,z,w,h,d){
if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,flatShading:true,emissive:color===0xffcf75?0xff9922:0}))
let m=new T.Mesh(g,mats.get(color));m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m
}
function part(...a){return shape(scene,...a)}
let floor=part(cube,0x314452,0,-.32,0,39,.6,39)
part(cube,0x867086,0,0,0,2,.06,20)
for(let z of [0,7])part(cube,0x867086,0,.01,z,16,.06,1.65)
let targets=[],banner=[0x9254df,0x15998f,0xb64454,0x3c79c7][state.banner||0]
const ring=new T.TorusGeometry(1,.067,7,40),pillar=new T.CylinderGeometry(1,1,1,10),hip=new T.ConeGeometry(1,1,4),robe=new T.CylinderGeometry(.55,1,1,9)
const gold=0xe6b16a,wood=0x483049,stone=0x777395,warm=0xffcf75,mint=0x65f6ee
const clusters=new Map(),actors=[]
function detail(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
 let k=g.uuid+c
 if(!clusters.has(k))clusters.set(k,{g,c,items:[]})
 let obj=new T.Object3D();obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(rx,ry,rz);obj.updateMatrix();clusters.get(k).items.push(obj.matrix)
}
for(let i=0;i<(light?68:110);i++){
let a=i*2.4,r=11+(i%6),x=Math.sin(a)*r,z=Math.cos(a)*r
if(z>8&&Math.abs(x)<10)continue
detail(cone,i%2?0x203551:0x233e47,x,1.6,z,1,3+i%4,1)
detail(cone,0x315162,x,2.55,z,.78,2.5+i%3,.78)
if(i%3===0)detail(cone,0x493f70,x*1.7,2,z*1.7,6,9+i%9,6)
}
function shadow(x,z,w,h){detail(pillar,0x232139,x,.059,z,w,.012,h)}
function lamp(x,z){
 detail(pillar,wood,x,.88,z,.065,1.8,.065)
 detail(pillar,gold,x,.18,z,.17,.36,.17)
 detail(orb,warm,x,1.9,z,.18,.29,.18)
 detail(cone,wood,x,2.23,z,.31,.32,.31)
 detail(pillar,gold,x,1.64,z,.23,.055,.23)
}
for(let j=-12;j<=12;j++){
 for(let i=-1;i<=1;i++){
 let c=[0x706484,0x827495,0x776b8b][(Math.abs(j*13+i))%3]
 detail(cube,c,i*.63,.03,j*.76,.604,.04,.73)
 if(Math.abs(j)>1)for(let z of [0,7])detail(cube,c,j*.69,.03,z+i*.54,.67,.04,.52)
 }
 if(j%5===0)for(let s of [-1,1])lamp(s*1.34,j*.76+1.2)
}
for(let i=0;i<170;i++){
 let x=Math.sin(i*37.2)*10,z=Math.cos(i*11.7)*9
 if(Math.abs(x)<1.7||Math.abs(z)<1.3||Math.abs(z-7)<1.1)continue
 detail(orb,0x285052,x,.08,z,.32,.24,.29)
 detail(orb,[0xe395ef,0x9a8dff,0xffca91][i%3],x+.1,.29,z,.078,.13,.08)
}
for(let s of [-1,1]){
 for(let k=0;k<8;k++){
 let x=s*(3+k),z=-10
 detail(cube,stone,x,1.15,z,1,2.3,.7)
 detail(cube,0xb1a4bf,x,2.52,z,.62,.44,.8)
 }
 for(let x of [3.5,9]){
 detail(pillar,stone,s*x,2.1,-10,1,4.2,1)
 detail(cone,0x523c83,s*x,5.4,-10,1.28,2.7,1.28)
 detail(cube,warm,s*x,3,-9,.21,.75,.08)
 }
}
let moon=part(orb,0xffedd4,-10,11,-20,2,2,2)
moon.material.emissive.setHex(0xffc886)
for(let i=0;i<125;i++)detail(orb,0xf1dcff,Math.sin(i*59)*25,5+(i*17%19),-19-i%8,.04,.04,.04)
function person(x,z,color){
 let g=new T.Group();scene.add(g);g.position.set(x,0,z);actors.push(g)
 const add=(...args)=>shape(g,...args)
 let torso=new T.Group();g.add(torso);g.userData.body=torso
 const top=(...args)=>shape(torso,...args)
 top(robe,color,0,.84,0,.42,.83,.32)
 top(robe,0x33243f,0,.56,-.11,.46,.22,.34)
 top(robe,color,0,.79,-.24,.53,1,.17).rotation.x=.24
 top(pillar,wood,0,.8,0,.36,.13,.3)
 top(cube,gold,0,.8,.306,.14,.105,.04)
 top(orb,color,0,1.52,0,.435,.49,.415)
 top(orb,0x171429,0,1.48,.218,.346,.34,.278)
 top(orb,gold,0,1.905,.27,.068,.107,.042)
 top(orb,mint,0,1.14,.31,.09,.11,.07)
 let legs=[],arms=[]
 for(let sign of [-1,1]){
 top(orb,warm,.133*sign,1.5,.474,.049,.064,.028)
 top(orb,gold,.35*sign,1.1,0,.198,.13,.223)
 let arm=new T.Group();arm.position.set(.385*sign,1.07,0);torso.add(arm);arms.push(arm)
 shape(arm,pillar,color,0,-.2,0,.11,.37,.11)
 shape(arm,pillar,gold,0,-.36,0,.117,.06,.117)
 shape(arm,orb,wood,0,-.445,0,.116,.124,.116)
 let leg=new T.Group();leg.position.set(.155*sign,.54,0);g.add(leg);legs.push(leg)
 shape(leg,pillar,0x28213b,0,-.23,0,.128,.45,.128)
 shape(leg,orb,wood,0,-.418,.05,.14,.12,.19)
 }
 g.userData.legs=legs;g.userData.arms=arms
 return g
}
let vortex
locs.forEach(([name,x,z],i)=>{
 let c=i===2?banner:[0x8e4883,0xb45745,0,0x454487,0x298d83][i]
 shadow(x,z,2.5,1.85)
 let wall=part(cube,i===3?0x34304b:0xa999ae,x,1.35,z,3.4,2.7,2.6)
 let roof=part(hip,c,x,3.52,z,2.97,1.95,2.46);roof.rotation.y=Math.PI/4
 detail(cube,wood,x,2.65,z,3.91,.22,3.1)
 detail(cube,wood,x,1.01,z,3.55,.14,2.76)
 detail(cube,wood,x,.24,z,3.65,.48,2.84)
 detail(cube,0x301c38,x,.94,z+1.35,.86,1.86,.15)
 detail(orb,wood,x,1.82,z+1.36,.45,.41,.09)
 detail(orb,gold,x+.27,.99,z+1.45,.048,.048,.048)
 for(let side of [-1,1]){
 let u=x+side
 for(let off of [.57,1.6])detail(cube,wood,x+side*off,1.36,z+1.34,.12,2.68,.13)
 detail(cube,warm,u,1.65,z+1.34,.56,.86,.08)
 detail(cube,wood,u,1.65,z+1.396,.07,.88,.045)
 detail(cube,wood,u,1.65,z+1.396,.56,.07,.045)
 if(i===2){
 let tx=x+2*side
 detail(pillar,stone,tx,2.09,z,.83,4.18,.83)
 detail(pillar,gold,tx,4.1,z,.93,.14,.93)
 detail(cone,c,tx,5.36,z,1.1,2.5,1.1)
 detail(orb,warm,tx,6.69,z,.108,.108,.108)
 detail(cube,warm,tx,3.02,z+.8,.19,.74,.08)
 detail(cube,c,tx,1.6,z+.87,.5,1.32,.07)
 }
 }
 if(i===2){detail(pillar,gold,0,5,z,.055,2,.055);detail(cube,c,.6,5.55,z,1.2,.68,.08)}
 if(i===0){
 detail(pillar,stone,x,3.8,z,.65,2.6,.65)
 detail(cone,c,x,5.76,z,.98,1.75,.98)
 detail(orb,gold,x,4.49,z+.64,.42,.42,.06)
 detail(cube,wood,x,4.6,z+.72,.052,.29,.04)
 detail(cube,wood,x+.1,4.48,z+.72,.22,.05,.04)
 }
 if(i===1)for(let j=-4;j<=4;j++){
 detail(cube,j%2?0xffdc9f:0xc8535d,x+j*.39,2.37,z+1.87,.39,.12,1.3,.32)
 detail(cube,j%2?0xffdc9f:0xc8535d,x+j*.39,2.07,z+2.46,.39,.26,.1)
 if(Math.abs(j)>1){detail(cube,wood,x+j*.39,.44,z+2,.39,.76,.54);detail(orb,j%2?0xee9264:0x66ce88,x+j*.39,.91,z+2,.19,.22,.2)}
 }
 if(i===3){
 detail(orb,0x174f77,x,1.44,z+1.52,1.03,1.23,.18)
 vortex=part(ring,mint,x,1.44,z+1.72,1.14,1.14,1.14)
 vortex.material.emissive.setHex(0x28dede)
 for(let n=0;n<8;n++)shape(vortex,orb,warm,Math.cos(n*Math.PI/4),Math.sin(n*Math.PI/4),.06,.086,.086,.086)
 }
 if(i===4){
 detail(orb,0x338e9b,x,3.38,z,1.55,1.4,1.55)
 detail(pillar,gold,x,4.97,z,.055,.8,.055)
 detail(ring,gold,x,5.58,z,.42,.42,.42)
 detail(orb,warm,x,5.58,z,.16,.16,.16)
 }
 let npc=person(x+1.52,z+2.94,c)
 npc.scale.setScalar(.84);npc.rotation.y=x>0?-.44:.44
 shadow(x+1.52,z+2.94,.48,.32)
 npc.traverse(m=>{if(m.isMesh){m.userData.place=i;targets.push(m)}})
 for(let m of [wall,roof]){m.userData.place=i;targets.push(m)}
 let label=document.createElement('button');label.textContent=name;box.append(label);label.onclick=()=>places.children[i].click()
 wall.userData.label=label
})
for(let {g,c,items} of clusters.values()){
 if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,flatShading:true,emissive:c===warm?0xff9922:0}))
 let batch=new T.InstancedMesh(g,mats.get(c),items.length)
 items.forEach((matrix,i)=>batch.setMatrixAt(i,matrix));scene.add(batch)
}
let hero=person(0,3,[0x9e66ff,0x299f80,0xd04366,0x499bea][state.dye]),goal=hero.position.clone(),pet=new T.Group()
if(state.pet)scene.add(pet)
shape(pet,orb,0xaa77ff,0,0,0,.32,.25,.45);shape(pet,orb,0xc995ff,0,.2,.36,.25,.24,.24)
let wings=[-1,1].map(s=>shape(pet,cone,0x8554ba,s*.37,.13,0,.28,.65,.15))

let mode=0,distance=1,introStart=0
let shade=part(pillar,0x211731,0,.069,3,.53,.014,.4)
let controls=document.createElement('div');controls.className='lens'
controls.innerHTML='<button>View · Follow</button><button>Replay arrival</button>'
box.after(controls)
controls.firstChild.onclick=()=>{mode=(mode+1)%3;introStart=-10;controls.firstChild.textContent='View · '+['Follow','Close','Wide'][mode]}
controls.lastChild.hidden=!!still
controls.lastChild.onclick=()=>{introStart=elapsed;mode=0;controls.firstChild.textContent='View · Follow'}
let title=document.createElement('div');title.className='arrival';title.textContent='Aster Village';box.append(title)
for(let side of [-1,1]){
 shape(pet,cone,gold,side*.154,.42,.32,.071,.26,.07)
 shape(pet,orb,warm,side*.12,.244,.56,.042,.049,.042)
}
shape(pet,cone,0x9463d7,0,-.03,-.56,.15,.7,.15).rotation.x=-1.82
pet.position.set(1,1.9,3)
if(state.role==='Sage')shape(hero,cone,0x7148b1,0,2.07,0,.39,.69,.39)
if(state.role==='Mystic')shape(hero,ring,gold,0,2.12,0,.39,.39,.39).rotation.x=1.57
if(state.role==='Warden')for(let side of [-1,1])shape(hero,cone,gold,side*.34,1.88,0,.106,.43,.11).rotation.z=-side*.47
let drops=Array.from({length:still?0:light?48:100},()=>part(cube,0xd4eaff,Math.random()*26-13,Math.random()*14,Math.random()*25-12,.035,.08,.035))
let ray=new T.Raycaster(),keys=new Set()
destination=(x,z)=>{introStart=-10;goal.set(Math.max(-9,Math.min(9,x)),0,Math.max(-9,Math.min(9,z)))}
renderer.domElement.onpointerdown=e=>{
let r=box.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2},camera)
let hit=ray.intersectObjects([...targets,floor],false)[0]
if(hit){let i=hit.object.userData.place;if(i!=null)places.children[i].click();else destination(hit.point.x,hit.point.z)}
}
function down(e){if(e.key.startsWith('Arrow')){keys.add(e.key);e.preventDefault()}}
function up(e){keys.delete(e.key)}
const clearKeys=()=>keys.clear()
window.addEventListener('blur',clearKeys)
window.addEventListener('keydown',down);window.addEventListener('keyup',up)
let clock=new T.Clock(),elapsed=0,lastFrame=-100
renderer.setAnimationLoop(()=>{
if(!dlg.open||!box.isConnected){
renderer.setAnimationLoop(null);window.removeEventListener('blur',clearKeys);window.removeEventListener('keydown',down);window.removeEventListener('keyup',up)
scene.children.forEach(m=>{if(m.isInstancedMesh)m.dispose()});for(let o of [ring,pillar,hip,robe,cube,cone,orb,...mats.values(),renderer])o.dispose();return}
let now=performance.now()
if(document.hidden||now-lastFrame<(light?30:15))return
lastFrame=now
let dt=Math.min(.08,clock.getDelta());if(!still)elapsed+=dt
let w=box.clientWidth,h=box.clientHeight
if(!w||!h)return
if(!renderer.sized||renderer.domElement.clientWidth!==w||renderer.domElement.clientHeight!==h){renderer.setSize(w,h);renderer.sized=true;camera.aspect=w/h;camera.updateProjectionMatrix()}
let p=hero.position
if(keys.size)destination(p.x+(keys.has('ArrowRight')-keys.has('ArrowLeft')),p.z+(keys.has('ArrowDown')-keys.has('ArrowUp')))
for(let [,x,z] of locs)if(Math.abs(goal.x-x)<1.85&&Math.abs(goal.z-z)<1.55)goal.z=z+1.65
let dir=goal.clone().sub(p),speed=Math.min(dir.length(),dt*5)
if(speed>0){
 const facing=Math.atan2(dir.x,dir.z),turn=facing-hero.rotation.y
 hero.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(still?1:Math.min(1,dt*15))
 p.addScaledVector(dir.normalize(),speed)
}
hero.userData.legs.forEach((leg,i)=>{
 let stride=speed&&!still?Math.sin(elapsed*13+i*Math.PI)*.74:0
 leg.rotation.x=stride;hero.userData.arms[i].rotation.x=-stride*.77
})
for(let [j,actor] of actors.entries()){
 actor.userData.body.position.y=still?0:.021*Math.sin(elapsed*2.4+j)+(actor===hero&&speed ? .055*Math.abs(Math.sin(elapsed*13)):0)
 if(actor!==hero)actor.userData.arms[0].rotation.z=!still&&p.distanceTo(actor.position)<3?-2+.32*Math.sin(elapsed*7):0
}
shade.position.set(p.x,.069,p.z)
vortex.rotation.z=elapsed*.57
pet.position.lerp(new T.Vector3(p.x+.95,1.86+.2*Math.sin(elapsed*4),p.z+.5),still?1:dt*6)
pet.rotation.y=hero.rotation.y*.66
wings.forEach((wing,i)=>wing.rotation.z=(i?1:-1)*(.88+.58*Math.cos(elapsed*9)))
let u=still?1:Math.min(1,(elapsed-introStart)/3.6),sweep=1-u*u*(3-2*u)
let zoom=mode===1 ? .54:mode===2?1.32:1
distance+=(zoom-distance)*(still?1:Math.min(1,dt*5))
let follow=distance<1?1:.72
camera.position.set(p.x*follow-8*sweep,12*distance+4*sweep,p.z*follow+14*distance-6*sweep)
camera.lookAt(p.x*follow,1+sweep*2,p.z*follow-1-5*sweep);camera.updateMatrixWorld()
box.classList.toggle('sweep',u<1)
for(let m of targets)if(m.userData.label){
 let i=m.userData.place,pt=new T.Vector3(m.position.x,[6.8,4.75,6.5,4.9,6.3][i],m.position.z).project(camera),label=m.userData.label
 label.hidden=u<1||pt.z>1||Math.abs(pt.x)>.86||Math.abs(pt.y)>.87
 label.style.left=(pt.x+1)*50+'%';label.style.top=(1-pt.y)*50+'%'
}
let sky=weather||autoWeather()
for(let d of drops){d.visible=sky!==1;d.scale.y=sky===2?.38:.055;d.position.y-=dt*(sky===2?11:2);if(d.position.y<0)d.position.y=14}
renderer.render(scene,camera)
})
}catch(e){box.innerHTML='<p>3D needs WebGL. Choose a destination below to meet its resident.</p>'}
}
