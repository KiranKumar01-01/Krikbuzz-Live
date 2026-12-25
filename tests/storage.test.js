import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {openStore,P} from '../server/storage.js';
test('SQLite persists deliveries, enforces uniqueness, and returns replay in order',async()=>{
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'kb-test-'));process.env.SQLITE_PATH=path.join(temp,'data.sqlite');delete process.env.DATABASE_URL;
 try{
  const store=await openStore();const vals=['demo',3,1,0,3,1,4,0,4,null,0,'Test Batter','Test Bowler','India','Australia',null,new Date().toISOString()];
  const insert=`INSERT INTO balls(match_id,seq,innings,over_no,ball_no,legal,bat_runs,extra_runs,total_runs,extra_type,wicket,batter,bowler,batting_team,bowling_team,commentary,created_at) VALUES(${vals.map((_,i)=>P(store,i+1)).join(',')})`;
  await store.run(insert,vals);await store.run(insert,vals.map((x,i)=>i===1?1:x));await assert.rejects(()=>store.run(insert,vals));
  const rows=await store.all('SELECT * FROM balls WHERE match_id=? AND seq>? ORDER BY seq ASC',['demo',0]);assert.deepEqual(rows.map(x=>x.seq),[1,3]);
  const future=await store.all('SELECT * FROM balls WHERE match_id=? AND seq>? ORDER BY seq ASC',['demo',1]);assert.deepEqual(future.map(x=>x.seq),[3]);
  await store.close();const reopened=await openStore();assert.equal((await reopened.all('SELECT * FROM balls')).length,2);await reopened.close();
 } finally{fs.rmSync(temp,{recursive:true,force:true});delete process.env.SQLITE_PATH;}
});
