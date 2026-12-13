async function barter(input,me,db){
const q=(stmt,...args)=>db.prepare(stmt).bind(...args)
const self=me.pid,{action,id,give,want}=input
const fail=message=>reply({message})
await db.prepare('CREATE TABLE IF NOT EXISTS trades (tid TEXT PRIMARY KEY, giver TEXT, taker TEXT, give INTEGER, want INTEGER, UNIQUE(giver,taker))').run()
const pair='EXISTS (SELECT 1 FROM bonds WHERE accepted=1 AND ((sender=giver AND recipient=taker) OR (sender=taker AND recipient=giver)))'
if(action==='offer'){
 if(![give,want].every(i=>Number.isInteger(i)&&i>=0&&i<7)||give===want)return fail('Choose two different materials.')
 let r=await q(`INSERT OR IGNORE INTO trades SELECT ?,?,?,?,? WHERE EXISTS(SELECT 1 FROM bonds WHERE accepted=1 AND ((sender=? AND recipient=?) OR (sender=? AND recipient=?))) AND EXISTS(SELECT 1 FROM heroes h JOIN players p ON h.owner=p.owner WHERE p.pid=? AND json_extract(h.data,'$.estate.bag[${give}]')>0)`,crypto.randomUUID(),self,id,give,want,self,id,id,self,self).run()
 if(!r.meta.changes)return fail('Check your synced inventory and friendship. Only one outgoing offer per friend is allowed.')
}
if(action==='cancelTrade')await q('DELETE FROM trades WHERE tid=? AND (giver=? OR taker=?)',id,self,self).run()
if(action==='swap'){
 let t=await q('SELECT * FROM trades WHERE tid=? AND taker=? AND '+pair,id,self).first()
 if(!t)return fail('Offer expired.')
 let a='$.estate.bag['+t.give+']',b='$.estate.bag['+t.want+']'
 let update=q(`UPDATE heroes SET revision=revision+1,data=json_set(data,
 '${a}',json_extract(data,'${a}')+CASE WHEN owner=(SELECT owner FROM players WHERE pid=?) THEN 1 ELSE -1 END,
 '${b}',json_extract(data,'${b}')+CASE WHEN owner=(SELECT owner FROM players WHERE pid=?) THEN -1 ELSE 1 END,
 '$.estate.receipt',?)
 WHERE owner IN (SELECT p.owner FROM players p JOIN trades t ON p.pid IN (t.giver,t.taker)
 JOIN players g ON t.giver=g.pid JOIN players r ON t.taker=r.pid
 JOIN heroes gh ON gh.owner=g.owner JOIN heroes rh ON rh.owner=r.owner
 WHERE t.tid=? AND t.taker=? AND ${pair}
 AND json_extract(gh.data,'${a}')>0 AND json_extract(rh.data,'${b}')>0
 AND json_extract(gh.data,'${b}') IS NOT NULL AND json_extract(rh.data,'${a}') IS NOT NULL)`,self,self,id,id,self)
 let del=q("DELETE FROM trades WHERE tid=? AND EXISTS(SELECT 1 FROM heroes h JOIN players p ON p.owner=h.owner WHERE p.pid=? AND json_extract(h.data,'$.estate.receipt')=?)",id,self,id)
 let [result]=await db.batch([update,del])
 if(result.meta.changes!==2)return fail('Trade unavailable. Check both synced inventories and refresh.')
}
let offers=(await q('SELECT tid,giver,taker,give,want FROM trades WHERE (giver=? OR taker=?) AND '+pair,self,self).all()).results
return reply({offers})
}
