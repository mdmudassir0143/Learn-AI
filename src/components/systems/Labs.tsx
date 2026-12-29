"use client";
import {useState} from "react";
import {weekOfDesign} from "@/content/systems";

type Dial = [string,number,number,number];
type Model = {title:string; controls:Dial[]; result:(x:number,y:number,z:number)=>[string,string]; challenge:string};
const num=(x:number)=>x.toLocaleString("en-US",{maximumFractionDigits:2});
export const models:Model[]=[
  {title:"Can both devices agree in 10 seconds?",controls:[["Poll interval (s)",1,20,10],["Fetch and render (s)",1,6,2]],
   result:(x,y)=>[num(x+y)+" s worst-case bound",x+y<=10?"Within budget if the fetch bound holds. Shorter polls increase read traffic.":"A change just after a poll can miss the deadline. Reserve time for the fetch."],
   challenge:"Find the longest safe interval. Then double the fetch time."},
  {title:"Will the server accept this edit?",controls:[["Stored revision",1,10,8],["If-Match revision",1,10,7],["Valid payload (0 or 1)",0,1,1]],
   result:(x,y,z)=>!z?["400 · Invalid","Validation runs before the conditional save. Fix the payload."]:x===y?["204 · Saved","The next stored revision is "+(x+1)+". Retrying the old precondition would now fail."]:["412 · Conflict","The client needs a fresh base. Preserve its unsaved changes."],
   challenge:"Reproduce a successful save, then retry against the new server revision."},
  {title:"Race two writers",controls:[["Starting revision",1,10,7],["Writer A base",1,10,7],["Writer B base",1,10,7]],
   result:(x,y,z)=>{const a=x===y, b=z===x+Number(a);return ["Final revision "+(x+Number(a)+Number(b)),"A "+(a?"commits":"conflicts")+" first. B "+(b?"commits":"conflicts")+" against revision "+(x+Number(a))+". Each accepted write increments the version."];},
   challenge:"Give both writers the same starting version. Now let B read after A commits."},
  {title:"Estimate combined traffic",controls:[["Active learners (thousands)",1,80,24],["Poll interval (s)",1,30,10],["Write peak multiplier",1,8,4]],
   result:(x,y,z)=>[num(x*1000/y+x*1000*z/30)+" requests/s",num(x*1000/y)+" average polls/s plus "+num(x*1000*z/30)+" peak writes/s. One save every 30 seconds per learner. Synchronized polls can make this worse."],
   challenge:"Try 8-second polling. How much read capacity buys that shorter wait?"},
  {title:"Find the overload point",controls:[["Arrivals per second",10,500,150],["Connections",1,40,10],["Hold time per query (ms)",10,300,100]],
   result:(x,y,z)=>{const cap=1000*y/z;return [num(cap)+" queries/s capacity", "One query per arrival, with no other overhead. "+(cap>x?num(cap-x)+" per second of spare capacity.":cap===x?"No spare capacity for bursts.":"Queue grows by "+num(x-cap)+" requests/s.")];},
   challenge:"Compare making queries twice as fast with adding twice as many connections. What limit is missing from the model?"},
  {title:"Stale availability",controls:[["Seats shown on screen",0,12,3],["Seats already taken since refresh",0,12,2],["Seats requested",1,12,2]],
   result:(x,y,z)=>{const left=Math.max(0,x-y);return [left>=z?"Hold granted":"Hold rejected",left+" actually available before the request. "+(left>=z?left-z+" left after the atomic update.":"No stock change. Offer a smaller quantity or waitlist.")];},
   challenge:"Create a request that looks valid on the screen and fails at the server."},
  {title:"Recover a notification queue",controls:[["Outage (minutes)",1,60,30],["Arrivals per second",1,120,40],["Worker capacity per second",1,200,100]],
   result:(x,y,z)=>[z>y?num(x*y/(z-y))+" minutes to drain":"No recovery at these rates",num(x*y*60)+" events waiting. "+num(z-y)+" per second of net drain capacity, assuming constant traffic."],
   challenge:"Find the minimum capacity that clears 30 minutes of accumulated work in 15 minutes."},
  {title:"Can the release continue?",controls:[["Eligible attempts (thousands)",1,200,100],["Bad outcomes",0,200,75],["Duplicate sales",0,3,0]],
   result:(x,y,z)=>[z||y>x?"Stop rollout":y===x?"Budget exhausted":"Within the example gates",num(x-y)+" failures remaining at 99.9%. "+(z?"A duplicate sale breaks the inventory rule regardless of latency.":"No observed duplicate sale. Check sample quality too.")],
   challenge:"Make the aggregate target pass while the release must stop."},
  {title:"Recheck a cached response",controls:[["Cached permission revision",1,12,8],["Live revision",1,12,9],["Active grant (0 or 1)",0,1,1]],
   result:(x,y,z)=>!z?["Withhold","Access has been revoked. Do not reuse the cached response."]:x!==y?["Refresh evidence","A changed revision invalidates the old decision. Retrieve authorized passages again."]:["Eligible for reuse","Assumes the same learner, question and source versions. Verify citations separately."],
   challenge:"Revoke a grant without changing the cached revision. Which guard catches it?"},
  {title:"Price a successful task",controls:[["Spend for 20 prompts (cents)",10,800,80],["Accepted answers",0,20,18],["Extra retry spend (cents)",0,100,10]],
   result:(x,y,z)=>[y?num((x+z)/y)+" cents per accepted answer":"No successful answers",num(5*y)+"% passed. "+(y>=18 && x+z<=5*y?"Meets a 90% quality floor and five-cent budget.":"Misses at least one target.")+" Check permission and latency independently."],
   challenge:"Compare a 20-cent saving against two more rejected answers."},
  {title:"Scope a one-hour change",controls:[["Understand the code (min)",5,35,10],["Implement (min)",10,45,30],["Independent tests (min)",0,25,15]],
   result:(x,y,z)=>[60-x-y-z+" minutes for the demo",z<10?"Protect time to test a boundary case and a counterexample.":x+y+z>55?"Cut a secondary feature before cutting verification.":"Use five minutes for a demo and keep the remainder for surprises."],
   challenge:"The repository takes 25 minutes to understand. Preserve testing and a five-minute demo."},
  {title:"Bound webhook fan-out",controls:[["Events per second",10,1000,500],["Subscribers per event",1,12,4],["One extra attempt (%)",0,100,10]],
   result:(x,y,z)=>[num(x*y*(100+z)/100)+" attempts/s",num(x*y)+" logical deliveries plus "+num(x*y*z/100)+" retries per second on average. At most one retry per delivery in this model."],
   challenge:"Find a traffic mix that overloads 3,000 attempts/s. Which customer should be isolated first?"}
];

export function Lab({n,onRecord}:{n:number;onRecord:(line:string)=>void}) {
  const model=models[weekOfDesign(n)-1];
  const [values,update]=useState(()=>model.controls.map(c=>c[3]));
  const [result,detail]=model.result(values[0],values[1],values[2]);
  const line=model.controls.map(([label],i)=>label+" = "+values[i]).join(", ")+" → "+result;
  return <div className="designLab">
    <div className="col"><p className="eyebrow">Interactive model · Week {weekOfDesign(n)}</p><h3>{model.title}</h3>
      {model.controls.map(([label,min,max],i)=><label key={label}>
        <span className="row between">{label}<strong>{values[i]}</strong></span>
        <input aria-label={label} type="range" min={min} max={max} value={values[i]} onChange={e=>update(values.map((v,j)=>i===j?Number(e.target.value):v))}/>
      </label>)}
    </div>
    <div className="col start"><div className="col" role="status"><h2>{result}</h2><p>{detail}</p></div>
      <p className="soft small">{model.challenge}</p>
      <button className="btn" onClick={()=>onRecord("Simulation · "+line)}>Add result to design</button>
    </div>
  </div>;
}
