export const BUCKETS=['0-5','6-10','11+'];
export const bucketOf=n=>n<=5?'0-5':n<=10?'6-10':'11+';
export const bucketPoints=(pred,actual)=>{const i=BUCKETS.indexOf(pred),j=BUCKETS.indexOf(bucketOf(actual));return i===j?10:Math.abs(i-j)===1?3:0;};
export const overText=balls=>`${Math.floor(balls/6)}.${balls%6}`;
export function inningsStats(balls){
 const result={runs:0,wickets:0,legalBalls:0,overs:'0.0',runRate:0,extras:0,fours:0,sixes:0};
 for(const b of balls){result.runs+=b.total_runs;result.wickets+=b.wicket?1:0;result.legalBalls+=b.legal?1:0;result.extras+=b.extra_runs;if(b.bat_runs===4)result.fours++;if(b.bat_runs===6)result.sixes++;}
 result.overs=overText(result.legalBalls);result.runRate=result.legalBalls?Number((result.runs*6/result.legalBalls).toFixed(2)):0;return result;
}
export function overRuns(balls,innings,over){return balls.filter(b=>b.innings===innings&&b.over_no===over).reduce((n,b)=>n+b.total_runs,0);}
export function scorerData(balls){const batters={};const bowlers={};for(const b of balls){const n=b.batter||'Unknown',bowler=b.bowler||'Unknown';batters[n]??={name:n,runs:0,balls:0,fours:0,sixes:0};batters[n].runs+=b.bat_runs;if(b.legal||b.extra_type==='no-ball')batters[n].balls++;if(b.bat_runs===4)batters[n].fours++;if(b.bat_runs===6)batters[n].sixes++;bowlers[bowler]??={name:bowler,balls:0,wickets:0,runs:0};bowlers[bowler].balls+=b.legal?1:0;bowlers[bowler].wickets+=b.wicket?1:0;bowlers[bowler].runs+=b.total_runs-(b.extra_type==='bye'?b.extra_runs:0);}return {batters:Object.values(batters).sort((a,b)=>b.runs-a.runs),bowlers:Object.values(bowlers).sort((a,b)=>b.wickets-a.wickets)};}
export function createDelivery({seq,previous,innings,random=Math.random,forced}){
 const prev=previous.filter(b=>b.innings===innings),s=inningsStats(prev);
 const legal=s.legalBalls,over_no=Math.floor(legal/6);const choices=['0','1','1','2','3','4','6','W','wide','no-ball'];let action=forced||choices[Math.floor(random()*choices.length)];if(!choices.includes(action))action='0';const extra_type=action==='wide'?'wide':action==='no-ball'?'no-ball':null;
 const extra_runs=extra_type?1:0,bat_runs=extra_type?0:action==='W'?0:Number(action),wicket=action==='W',isLegal=!extra_type;
 const batting=innings===1?['India','Australia']:['Australia','India'];const batters=innings===1?['A. Sharma','V. Kohli','S. Gill','S. Yadav','H. Pandya','R. Jadeja','K. Rahul','A. Patel','J. Bumrah','M. Siraj','K. Yadav']:['T. Head','D. Warner','S. Smith','M. Marsh','G. Maxwell','A. Carey','M. Stoinis','P. Cummins','M. Starc','A. Zampa','J. Hazlewood'];
 const bowler=innings===1?['M. Starc','P. Cummins','J. Hazlewood','A. Zampa'][over_no%4]:['J. Bumrah','M. Siraj','K. Yadav','A. Patel'][over_no%4];
 const dismissed=s.wickets;const batter=batters[Math.min(10,Math.floor(legal/10)+dismissed)];
 return {match_id:'demo',seq,innings,over_no,ball_no:legal%6+1,legal:isLegal,bat_runs,extra_runs,total_runs:bat_runs+extra_runs,extra_type,wicket,batter,bowler,batting_team:batting[0],bowling_team:batting[1],created_at:new Date().toISOString(),commentary:null};
}
export function completed(balls,innings){const items=balls.filter(b=>b.innings===innings),s=inningsStats(items);if(s.legalBalls>=120||s.wickets>=10)return true;if(innings===2){const a=inningsStats(balls.filter(b=>b.innings===1));if(s.runs>a.runs)return true;}return false;}
export function factsFromBalls(balls){const innings=balls.length?Math.max(...balls.map(b=>b.innings)):1;const current=balls.filter(b=>b.innings===innings),previous=balls.filter(b=>b.innings===1);const stats=inningsStats(current),leaders=scorerData(current),first=inningsStats(previous);return {innings,score:stats,firstInnings:first,batters:leaders.batters,bowlers:leaders.bowlers,lastBall:current.at(-1)||null,historyCount:balls.length};}
export function answerFromFacts(question,f){const q=question.toLowerCase();if(!f.historyCount)return 'No deliveries have been recorded yet, so I cannot answer that from match data.';
 if(/top scor|highest scor|leading run|most run|best batter/.test(q)){const p=f.batters[0];return p?`${p.name} is the current innings top scorer with ${p.runs} runs from ${p.balls} balls.`:'No batter statistics are available yet.';}
 if(/wicket|how many out/.test(q))return `${f.score.wickets} wicket(s) have fallen in innings ${f.innings}.`;
 if(/run rate|current rr/.test(q))return `The current run rate is ${f.score.runRate} runs per over.`;
 if(/score|runs scored|total runs/.test(q))return `Innings ${f.innings}: ${f.score.runs}/${f.score.wickets} after ${f.score.overs} overs.`;
 if(/overs|how many balls/.test(q))return `${f.score.legalBalls} legal deliveries have been bowled in innings ${f.innings} (${f.score.overs} overs).`;
 if(/last ball|latest ball/.test(q)){const b=f.lastBall;return b?`Delivery #${b.seq}: ${b.batter} scored ${b.bat_runs} bat run(s) with ${b.extra_runs} extra run(s)${b.wicket?', and a wicket fell':''}.`:'No ball data.';}
 if(/target|need to win|required runs/.test(q)){if(f.innings!==2)return 'A target has not yet been set because the first innings is in progress.';return `Target ${f.firstInnings.runs+1}; ${Math.max(0,f.firstInnings.runs+1-f.score.runs)} runs needed.`;}
 return 'I cannot verify that answer from the stored match data. Ask about score, top scorer, wickets, run rate, overs, last ball or target.';
}
export function fallbackCommentary(b){if(b.wicket)return `WICKET! ${b.bowler} dismisses ${b.batter}.`;if(b.extra_type)return `${b.extra_type==='wide'?'Wide ball':'No ball'} from ${b.bowler}. One extra added.`;if(b.bat_runs===6)return `SIX! ${b.batter} clears the boundary off ${b.bowler}.`;if(b.bat_runs===4)return `FOUR! ${b.batter} finds the gap against ${b.bowler}.`;return `${b.batter} takes ${b.bat_runs} run${b.bat_runs===1?'':'s'} off ${b.bowler}.`;}
