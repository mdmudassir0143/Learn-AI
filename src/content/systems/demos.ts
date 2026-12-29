// Small deterministic teaching models. Each experiment varies one input and one assumption.
export type Experiment = {
  title: string;
  input: [label:string, min:number, max:number, initial:number];
  option: string;
  run: (value:number, enabled:boolean) => [headline:string, explanation:string];
};

const number = (n:number) => n.toLocaleString("en-US",{maximumFractionDigits:2});
const pct = (n:number) => number(n * 100) + "%";

export const experiments:Record<number,Experiment> = {
  1: {
    title:"When does the phone catch up?",
    input:["Seconds until the next poll",0,12,9], option:"Ask immediately on reconnect",
    run:(wait,now)=>{
      const total=(now?0:wait)+2;
      return [total+" seconds · "+(total<=10?"on time":"late"),
        (now?"A reconnect triggers an extra request.":wait+" s waiting for a poll.")+" Add 2 s to fetch and draw. "+(total<=10?"The phone shows lesson 50 within 10 s.":"Try reducing the wait or asking immediately.")];
    }
  },
  2: {
    title:"Will a stale phone undo your work?",
    input:["Lesson last seen by phone",46,50,48], option:"Merge completed lessons",
    run:(n,merge)=>["Completed through "+(merge?50:n),
      "The laptop finished 50. "+(merge?"Taking the union preserves all completions and lets the phone save its note.":"Replacing the whole record loses "+(50-n)+" completion(s) when the phone saves a note.")],
  },
  3: {
    title:"Interrupt a delivery",
    input:["Edits waiting locally",1,8,3], option:"Store edits on disk before sending",
    run:(n,disk)=>[(disk?n-1:0)+" pending after restart",
      "The first edit was confirmed before the app closed. "+(disk?"Remove its ID from the saved queue. The remaining edits can still be sent.":(n-1)+" unconfirmed edit(s) were in memory and disappeared on restart.")],
  },
  4: {
    title:"Save an edit made on version 7",
    input:["Current server version",7,12,8], option:"Require If-Match v7",
    run:(n,check)=>check&&n!==7?["412 · Edit held back","The server already has v"+n+". Keep the local draft and compare both versions."]:
      ["204 · Saved as v"+(n+1),n===7?"Both versions match. The save advances the revision.":"An unconditional write replaced a newer note. Try the version check."],
  },
  5: {
    title:"Try a fake repository",
    input:["Revision returned by fake",9,15,12], option:"Import a file instead of a web edit",
    run:(v,file)=>[v===12?(file?"Row imported":"204 · Saved"):(file?"Row skipped":"412 · Conflict"),
      "The shared policy expects revision 12. "+(v===12?"It accepts the change.":"It reports a conflict.")+" Switch callers to see how the same decision is presented."],
  },
  6: {
    title:"Update a page from an old phone",
    input:["Bookmarks already saved",1,10,4], option:"Treat a missing list as empty",
    run:(n,clear)=>[(clear?0:n)+" bookmarks left",clear?"The old app never sent a list. Defaulting to an empty one silently erased "+n+" bookmarks.":"The server changed the page only. Sending an explicit empty list would clear the bookmarks."],
  },
  7: {
    title:"Fetch one learner’s course",
    input:["Learners in a table",1,100,50], option:"Use an index on learner and course",
    run:(n,index)=>[number((index?1:n)*36)+" candidate rows","Each learner has 36 rows. "+(index?"The matching range contains one course. Index traversal and storage still cost work.":"A full scan examines "+n+" × 36 rows to keep 36. Count candidates first. Measure elapsed time separately.")],
  },
  8: {
    title:"Race editors who all read v7",
    input:["Simultaneous editors",2,8,2], option:"Compare and write atomically",
    run:(n,guard)=>[guard?"1 saved · "+(n-1)+" conflicts":n+" saves · 1 surviving draft",
      guard?"Only the first write sees v7. The other drafts can be recovered and compared with v8.":"Each save replaces the previous text. "+(n-1)+" edits disappear even though every writer saw success."],
  },
  9: {
    title:"Compare two retry instructions",
    input:["Retries in the phone draft",0,4,2], option:"Laptop changes one retry to zero",
    run:(n,changed)=>{
      const laptop=changed?0:1;
      const conflict=n!==1&&changed&&n!==laptop;
      return [conflict?"Ask the author":"Keep "+(n===1?laptop:n)+" retries","Original 1 · Phone "+n+" · Laptop "+laptop+". "+(conflict?"Both rewrote the original differently. Preserve both.":n===laptop?"The two drafts agree.":"Only one draft changed. Keep that change.")];
    }
  },
  10: {
    title:"Crash halfway through events 31–40",
    input:["Events applied before the crash",0,10,4], option:"Save checkpoint 40 before applying",
    run:(n,early)=>[early?(10-n)+" events skipped":"All 10 recovered",early?"Restart asks for events after 40. Only "+n+" were actually applied.":"Restart at 30. Ignore "+n+" repeated IDs and apply "+(10-n)+" missing events before advancing."],
  },
  11: {
    title:"Give one reward for one lesson",
    input:["Devices reporting the same completion",1,6,2], option:"Make the reward key unique",
    run:(n,unique)=>[(unique?1:n)+" credit(s)","Each device sends a distinct ID twice. Request deduplication removes "+n+" retries. "+(unique?"The shared enrollment and lesson key permits only one credit.":"Different request IDs still create separate credits.")],
  },
  12: {
    title:"Can the service handle a rush?",
    input:["Peak write multiplier",1,8,4], option:"Poll every 8 s instead of 10 s",
    run:(x,fast)=>{
      const reads=24000/(fast?8:10), load=800*x+reads;
      return [number(load)+" requests/s",number(800*x)+" writes + "+number(reads)+" reads. With a simplified 6,000 requests/s limit, "+number(Math.abs(6000-load))+" requests/s "+(load>6000?"exceed capacity.":"remain spare.")];
    }
  },
  13: {
    title:"Size the origin connection",
    input:["Peak traffic multiplier",1,10,5], option:"Serve 80% of reads at the CDN",
    run:(n,edge)=>{
      const r=n*(edge?200:1000);
      return [number(r*20/1000)+" MB/s from origin",number(r)+" reads/s × 20 kB per response. This counts public pages only. "+number(200*n)+" hold requests/s still reach the service."];
    }
  },
  14: {
    title:"Move the 95th percentile",
    input:["Slow requests out of 20",1,8,1], option:"Drop slow requests at 500 ms",
    run:(n,drop)=>["Successful p95 · "+(!drop&&n>1?900:80)+" ms",
      drop?(20-n)+" fast successes at 80 ms and "+n+" timeouts. The success chart hides "+pct(n/20)+" failures.":"Sort "+(20-n)+" replies at 80 ms and "+n+" at 900 ms. Item 19 sets p95. Watch what happens between one and two slow requests."],
  },
  15: {
    title:"Find what saves the most time",
    input:["Pool wait in ms",0,300,220], option:"Halve render time",
    run:(n,fast)=>[n+30+(fast?10:20)+" ms total",n+" ms waiting + 30 ms querying + "+(fast?10:20)+" ms rendering. "+(n>30?"Waiting dominates. Try reducing it by 50 ms.":"The query is now at least as expensive as either other step.")],
  },
  16: {
    title:"Expire a popular poster",
    input:["Readers arriving together",1,100,50], option:"Share one refresh per key",
    run:(n,share)=>[(share?1:n)+" origin "+(share||n===1?"read":"reads"),
      share?"One worker fetches the poster. "+(n-1)+" others wait for that result on this instance.":"All "+n+" requests miss before anyone refills the cache. Share a refresh to remove duplicate work."],
  },
  17: {
    title:"Sell the final seat",
    input:["Buyers who see one seat",2,8,2], option:"Check stock inside the update",
    run:(n,safe)=>[safe?"1 hold · "+(n-1)+" declined":n+" promises · 1 seat",
      safe?"The first transaction changes 1 to 0. Every later check sees 0, even if the screen showed 1.":"Every buyer passed the same stale check. The service promised "+(n-1)+" seats it cannot deliver."],
  },
  18: {
    title:"Did the buyer get a hold?",
    input:["Seats claimed since the page showed 4",0,4,3], option:"Lose the reply after the decision",
    run:(n,lost)=>{
      const result=n<=2?"Two seats held":"Hold rejected";
      return [lost?"Pending · Check status":result,(4-n)+" seats were available for a request of 2. "+(lost?"Look up the original request. It reports “"+result+"”.":n>2?"Offer a smaller request or a waitlist.":"Show the hold and its expiration time.")];
    }
  },
  19: {
    title:"Crash between booking and publication",
    input:["Bookings committed before the outage",1,20,8], option:"Commit an outbox entry with each booking",
    run:(n,safe)=>[(safe?n:0)+" events available to replay",
      safe?"The relay can recover all "+n+" events. A crash after sending can still duplicate an event.":"The service stopped before sending. All "+n+" bookings exist, but there is no saved instruction to notify the buyer."],
  },
  20: {
    title:"Redeliver event E7",
    input:["Retries after an accepted send",0,5,2], option:"Reuse E7 at a provider that remembers it",
    run:(n,reuse)=>[(reuse?1:n+1)+" emails sent",n+1+" attempts reached the provider. "+(reuse?"The first produced an email. Every later attempt returned the saved receipt.":"Every new key looks like another email. A local crash lost the original acknowledgment.")],
  },
  21: {
    title:"Watch the queue recover",
    input:["Minutes since workers restarted",0,30,10], option:"Pause new arrivals",
    run:(m,pause)=>{
      const net=pause?100:60;
      return [number(Math.max(0,72000-m*60*net))+" jobs left","Start with 72,000. Workers clear "+net+" old jobs/s after new work. The queue empties after "+(1200/net)+" minutes at this rate."];
    }
  },
  22: {
    title:"How long will the budget last?",
    input:["New failures each minute",1,25,5], option:"Mitigation cuts the rate by 80%",
    run:(n,cut)=>{
      const rate=n*(cut?0.2:1);
      return [number(25/rate)+" min to exhaustion","75 of 100 failures spent. Divide the 25 remaining by "+number(rate)+" failures/min. This estimate assumes a fixed allowance and steady rate."];
    }
  },
  23: {
    title:"Test a confirmation patch",
    input:["Forced commit failures in 10 bookings",0,10,1], option:"Send only from committed events",
    run:(n,safe)=>[(safe?0:n)+" false confirmations",(10-n)+" bookings saved. "+(safe?10-n:10)+" emails sent. "+(!n?"Inject a failure to distinguish the designs.":safe?"The failed transactions leave no event to send.":"The email went out before the booking was safe.")],
  },
  24: {
    title:"Limit the impact of a bad release",
    input:["Traffic on the new version (%)",0,100,10], option:"Route everyone back to the compatible version",
    run:(n,back)=>{
      const share=back?0:n/100;
      return [number(10000*(share*0.08+(1-share)*0.002))+" expected errors per 10,000",pct(share)+" sees an 8% error rate. The rest sees 0.2%. Check old holds and queued work before declaring recovery."];
    }
  },
  25: {
    title:"Can the tutor answer from these files?",
    input:["Relevant passages across both users",1,5,3], option:"One supporting passage belongs to the learner",
    run:(n,own)=>[own?"Cite 1 authorized passage":"Abstain · Ask for a source",
      (n-Number(own))+" matching passage(s) are private to the other user and excluded before generation. "+(own?"The remaining passage supports the claim.":"More inaccessible matches cannot help.")],
  },
  26: {
    title:"Score five returned passages",
    input:["Relevant matches out of 4 needed",0,4,3], option:"One irrelevant result is private",
    run:(n,leak)=>[pct(n/5)+" precision · "+pct(n/4)+" recall",n+" hits among 5 results, with 4 required. "+(leak?"Access check failed. Even an irrelevant private result blocks release.":"All results are authorized. Check relevance separately.")],
  },
  27: {
    title:"Revoke access during generation",
    input:["Revocation time in ms",0,1000,400], option:"Check grants again before sending",
    run:(n,check)=>[n<=800?(check?"Answer withheld":"Private answer leaked"):"Sent while authorized",
      "Access starts valid just before 0 ms. Revocation at "+n+" ms "+(n<=800?"takes effect by":"comes after")+" the 800 ms release check. "+(check?"Buffered output can still be stopped before release.":"Only the initial permission was checked.")],
  },
  28: {
    title:"Which search slows the answer?",
    input:["Search B duration in ms",20,300,160], option:"Run both searches in parallel",
    run:(n,parallel)=>{
      const search=parallel?Math.max(90,n):90+n;
      return [(search+640)+" ms to a verified reply",(parallel?"Longer of 90 and "+n:"90 + "+n)+" = "+search+" ms for search. Add 600 ms generation and 40 ms validation. "+(search>160?"Over an 800 ms target.":"Within an 800 ms target.")];
    }
  },
  29: {
    title:"When does the $6 route win?",
    input:["Accepted answers on route B out of 20",0,20,18], option:"Add $1 in retry costs to B",
    run:(n,retry)=>{
      const cost=retry?7:6;
      return [n?number(100*cost/n)+"¢ per useful B answer":"B has no useful answers",
        "A costs $4 for 10 successes, or 40¢ each. "+(n?"B spends $"+cost+" for "+n+". "+(cost*10<4*n?"B costs less per success.":cost*10===4*n?"Costs tie.":"A costs less per success."):"There is no valid per-success cost for B.")];
    }
  },
  30: {
    title:"Reopen a failed model route",
    input:["Seconds since the breaker opened",0,60,20], option:"The trial request succeeds",
    run:(n,ok)=>[n<30?"Open · Use fallback":ok?"Probe passed · Restore gradually":"Probe failed · Reopen",
      n<30?"Wait "+(30-n)+" s before the first probe. A trial result matters only after cooldown.":ok?"A small trial passed. Watch quality and latency on a limited traffic share.":"Keep verified sources available and begin another cooldown. Avoid sending the whole queue."],
  },
  31: {
    title:"Trace a change to the citation helper",
    input:["Other routes calling the helper",1,8,3], option:"Keep the change inside the save route",
    run:(n,local)=>[(local?1:1+n)+" route(s) directly affected",
      local?"The shared helper is unchanged. Check the save behavior and confirm another caller still works.":"Save and "+n+" other callers share this behavior. Follow incoming arrows and add a preservation test for each distinct contract."],
  },
  32: {
    title:"Build a recent answers list",
    input:["Maximum items",1,4,2], option:"Remove permission for A",
    run:(n,revoked)=>{
      const history=["D","C","A","B","A"];
      const visible=[...new Set(history.reverse().filter(id=>!revoked||id!=="A"))];
      return ["Recent · "+visible.slice(0,n).join(", "),"The history starts with D, C, A, B, A in that order. Scan backward, "+(revoked?"skip A, ":"")+"remove repeats and stop at the limit. "+(visible.length<n?"Only three are visible.":"The newest visible answer comes first.")];
    }
  },
  33: {
    title:"Challenge a polling decision",
    input:["Seconds between polls",1,20,8], option:"Require visible updates within 5 s",
    run:(n,strict)=>{
      const limit=strict?5:10;
      return [number(24000/n)+" polls/s · "+(n+2<=limit?"meets delay target":"misses delay target"),
        "For 24,000 devices the worst wait plus a 2 s fetch is "+(n+2)+" s against "+limit+" s. Compare the read load with the cost of holding 24,000 push connections."];
    }
  },
  34: {
    title:"Rank visits and resolve a tie",
    input:["Number of winners",0,3,2], option:"Add another visit to lesson 5",
    run:(n,extra)=>{
      const counts=[{id:5,total:2+Number(extra)},{id:2,total:2},{id:7,total:3}];
      counts.sort((a,b)=>b.total-a.total||a.id-b.id);
      return ["Top "+n+" · ["+counts.slice(0,n).map(c=>c.id).join(", ")+"]","Counts in rank order · "+counts.map(c=>"ID "+c.id+" × "+c.total).join(", ")+". Smaller IDs win equal counts."];
    }
  },
  35: {
    title:"One subscriber keeps timing out",
    input:["Retry rounds for destination D",0,5,1], option:"Retry only the unconfirmed delivery",
    run:(n,only)=>[(4+n*(only?1:4))+" attempts for 4 destinations",
      "A, B and C acknowledged the first attempt. "+(only?"Retry D with the same key so the others receive no duplicates.":(3*n)+" unnecessary attempts go to healthy subscribers. Each one costs capacity.")],
  },
  36: {
    title:"Decide whether to start a pilot",
    input:["Supported answers out of 20",15,20,19], option:"One answer disclosed a revoked source",
    run:(n,leak)=>[leak?"Hold · Permission failure":n<18?"Hold · Quality below 90%":"Eligible for a limited pilot",
      pct(n/20)+" supported. Assume cost and latency passed. "+(leak?"A single observed disclosure blocks release regardless of quality.":n<18?"At least 18 supported answers are required.":"A small test cannot prove safety. Name an owner and a rollback trigger.")],
  },
};
