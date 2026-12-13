async function realm(req,db,user){
 if(req.method!=='POST'||req.headers.get('x-ascend-user')!==user||req.headers.get('content-type')!=='application/json')return reply({},403)
 let input=await req.json().catch(()=>null)
 if(!input||typeof input.action!=='string')return reply({},400)
 let {action,id='',name='',goal}=input
 const error=message=>reply({message})
 const sql=(q,...a)=>a.length?db.prepare(q).bind(...a):db.prepare(q)
 const one=(...a)=>sql(...a).first(),run=(...a)=>sql(...a).run(),all=async(...a)=>(await sql(...a).all()).results
 const code=()=>crypto.randomUUID().replaceAll('-','').slice(0,20)
 const validName=typeof name==='string'&&name.trim().length>=2&&name.length<=26
 if(typeof id!=='string'||id.length>64)return error('Invalid code.')
 await db.batch([
 sql('CREATE TABLE IF NOT EXISTS players (owner TEXT PRIMARY KEY, pid TEXT UNIQUE, alias TEXT, token TEXT UNIQUE, guild TEXT, baseline INTEGER DEFAULT 0)'),
 sql('CREATE TABLE IF NOT EXISTS bonds (sender TEXT, recipient TEXT, accepted INTEGER DEFAULT 0, PRIMARY KEY(sender,recipient))'),
 sql('CREATE TABLE IF NOT EXISTS circles (gid TEXT PRIMARY KEY, title TEXT, captain TEXT UNIQUE, invite TEXT UNIQUE, goal INTEGER, round INTEGER DEFAULT 1)')
 ])
 let me=await one('SELECT * FROM players WHERE owner=?',user)
 if(!me&&action==='start'){
 if(!validName)return error('Choose a display name of 2–26 characters.')
 await run('INSERT OR IGNORE INTO players (owner,pid,alias,token) VALUES(?,?,?,?)',user,code(),name.trim(),code())
 me=await one('SELECT * FROM players WHERE owner=?',user)
 }
 if(!me)return reply({active:false})
 const self=me.pid
 if(['offer','offers','swap','cancelTrade'].includes(action))return barter(input,me,db)
 if(action==='remove'||action==='delete'){
 await db.prepare('CREATE TABLE IF NOT EXISTS trades (tid TEXT PRIMARY KEY, giver TEXT, taker TEXT, give INTEGER, want INTEGER, UNIQUE(giver,taker))').run()
 if(action==='remove')await run('DELETE FROM trades WHERE (giver=? AND taker=?) OR (giver=? AND taker=?)',self,id,id,self)
 else await run('DELETE FROM trades WHERE giver=? OR taker=?',self,self)
 }
 const count="COALESCE(json_extract(h.data,'$.count'),0)"
 const xp="COALESCE((SELECT SUM(value) FROM json_each(h.data,'$.stats')),0)"
 const filter='(sender=? AND recipient=?) OR (recipient=? AND sender=?)'
 if(action==='request'){
 let peer=await one('SELECT pid FROM players WHERE token=?',id)
 if(!peer||peer.pid===self)return error('Check the friend code and try again.')
 let other=peer.pid
 let result=await run('INSERT OR IGNORE INTO bonds(sender,recipient) SELECT ?,? WHERE NOT EXISTS(SELECT 1 FROM bonds WHERE '+filter+')',self,other,self,other,self,other)
 if(!result.meta.changes)return error('Already connected or awaiting a response.')
 }
 if(action==='accept')await run('UPDATE bonds SET accepted=1 WHERE sender=? AND recipient=?',id,self)
 if(action==='remove')await run('DELETE FROM bonds WHERE '+filter,self,id,self,id)
 if(action==='rotate')await run('UPDATE players SET token=? WHERE pid=?',code(),self)
 let baseline="(SELECT COALESCE(json_extract(data,'$.count'),0) FROM heroes WHERE owner=players.owner)"
 if(action==='create'||action==='join'){
 if(me.guild)return error('Leave your current guild first.')
 let gid=code()
 if(action==='create'){
 if(!validName||![10,25,50].includes(goal))return error('Enter a guild name and choose a goal.')
 await db.batch([sql('INSERT INTO circles(gid,title,captain,invite,goal) VALUES(?,?,?,?,?)',gid,name.trim(),self,code(),goal),sql('UPDATE players SET guild=?,baseline=COALESCE('+baseline+',0) WHERE pid=? AND guild IS NULL',gid,self)])
 }else{
 let result=await run('UPDATE players SET guild=(SELECT gid FROM circles WHERE invite=?),baseline=COALESCE('+baseline+',0) WHERE pid=? AND guild IS NULL AND EXISTS(SELECT 1 FROM circles WHERE invite=?)',id,self,id)
 if(!result.meta.changes)return error('Guild code not found.')
 }
 }
 if(me.guild){
 let guild=await one('SELECT * FROM circles WHERE gid=?',me.guild)
 if(guild?.captain===self){
 if(action==='rotateGuild')await run('UPDATE circles SET invite=? WHERE captain=?',code(),self)
 if(action==='kick'&&id!==self)await run('UPDATE players SET guild=NULL WHERE guild=? AND pid=?',me.guild,id)
 if(action==='next'){
 if(![10,25,50].includes(goal))return error('Choose a valid goal.')
 let score=await one('SELECT SUM(MAX(0,'+count+'-p.baseline)) AS total FROM players p LEFT JOIN heroes h ON p.owner=h.owner WHERE p.guild=?',me.guild)
 if(score.total<guild.goal)return error('Finish the current challenge first.')
 await db.batch([sql('UPDATE players SET baseline=COALESCE('+baseline+',0) WHERE guild=?',me.guild),sql('UPDATE circles SET goal=?,round=round+1 WHERE gid=?',goal,me.guild)])
 }
 if(action==='leave'||action==='delete')await db.batch([sql('UPDATE players SET guild=NULL WHERE guild=?',me.guild),sql('DELETE FROM circles WHERE gid=?',me.guild)])
 }else if(action==='leave')await run('UPDATE players SET guild=NULL WHERE pid=?',self)
 }
 if(action==='delete'){
 await db.batch([sql('DELETE FROM bonds WHERE recipient=? OR sender=?',self,self),sql('DELETE FROM players WHERE pid=?',self)])
 return reply({active:false})
 }
 me=await one('SELECT * FROM players WHERE pid=?',self)
 let pending=await all('SELECT p.pid,p.alias,b.recipient=? AS incoming FROM bonds b JOIN players p ON p.pid=CASE WHEN b.sender=? THEN b.recipient ELSE b.sender END WHERE b.accepted=0 AND (b.sender=? OR b.recipient=?)',self,self,self,self)
 let friends=await all('SELECT p.pid,p.alias,'+xp+' AS xp FROM players p LEFT JOIN heroes h ON h.owner=p.owner WHERE p.pid=? OR p.pid IN (SELECT CASE WHEN sender=? THEN recipient ELSE sender END FROM bonds WHERE accepted=1 AND (sender=? OR recipient=?)) ORDER BY xp DESC,p.alias',self,self,self,self)
 let guild=null
 if(me.guild){
 let g=await one('SELECT * FROM circles WHERE gid=?',me.guild)
 if(g){
 let members=await all('SELECT p.pid,p.alias,MAX(0,'+count+'-p.baseline) AS score FROM players p LEFT JOIN heroes h ON h.owner=p.owner WHERE p.guild=? ORDER BY score DESC,p.alias',g.gid)
 guild={gid:g.gid,title:g.title,goal:g.goal,round:g.round,members,invite:g.captain===self?g.invite:null}
 }
 }
 return reply({active:true,self,token:me.token,pending,friends,guild})
}
