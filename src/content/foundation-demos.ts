import type { Experiment } from "./systems/demos";

// These are deliberately local models. They make no network calls or persistent changes.
export const foundations: Record<number,Experiment> = {
  1: {
    title:"Which package can the script see?",
    input:["Shared package version",1,5,3], option:"Activate this project’s .venv",
    run:(n,on)=>["Script imports version "+(on?2:n),
      "The project needs version 2. "+(on?"Its own copy stays at 2 even when the shared version changes.":n===2?"This happens to work now. Move the slider to simulate another project upgrading.":"The shared version differs. Try activating the project’s environment.")],
  },
  2: {
    title:"Read three ticket quantities",
    input:["First entry",0,8,3],option:"Convert each entry to an integer",
    run:(n,cast)=>[cast?"Total · "+(n+3):"Joined text · “"+n+"12”",
      "The entries are “"+n+"”, “1” and “2”. "+(cast?"Each loop adds the numeric value. "+(n+3>=6?"The group qualifies for six tickets.":"The total is below six."):"Adding strings joins them. Convert the entries before comparing the total with 6.")],
  },
  3: {
    title:"What goes into the next commit?",
    input:["Files changed",1,8,4],option:"Stage only the first file",
    run:(n,one)=>[(one?1:n)+" file(s) included","This branch has "+n+" changed files. "+(one?n-1:0)+" remain unstaged after committing the selected changes."],
  },
  4: {
    title:"Format a bill in rupees",
    input:["Items at 125 paise each",1,12,3],option:"Use whole rupees only",
    run:(n,whole)=>["₹"+(whole?Math.floor(125*n/100):(125*n/100).toFixed(2)),
      (125*n)+" paise in the ledger. "+(whole?"Integer division leaves out "+(125*n%100)+" paise.":"Two decimal places show the full amount.")],
  },
  5: {
    title:"Slice a list of five letters",
    input:["Stop position",0,5,3],option:"Begin at position 1",
    run:(n,start)=>{
      const letters=["A","B","C","D","E"].slice(Number(start),n);
      return ["["+letters.join(", ")+"]","Start at "+Number(start)+" and exclude position "+n+". The slice keeps "+letters.length+" items. Positions begin at zero."];
    },
  },
  6: {
    title:"Count repeated order IDs",
    input:["Copies of order A",1,8,3],option:"Keep distinct IDs only",
    run:(n,set)=>[(set?2:n+1)+" entries","Order A appears "+n+" times. B appears once. "+(set?"A set keeps each ID once.":"The list preserves all occurrences. Try removing duplicates.")],
  },
  7: {
    title:"Can the next function add a fee?",
    input:["Subtotal",1,100,40],option:"Return the subtotal instead of printing",
    run:(n,ret)=>[ret?"Total · "+(n+5):"TypeError",
      ret?"The caller receives "+n+" and adds a fee of 5.":"The screen shows "+n+", but the function implicitly returns None. Adding 5 to None fails."],
  },
  8: {
    title:"Filter and sort the amounts",
    input:["Minimum amount",0,10,4],option:"Largest first",
    run:(n,desc)=>{
      const rows=[7,1,9,4].filter(x=>x>=n).sort((a,b)=>desc?b-a:a-b);
      return ["["+rows.join(", ")+"]","From [7, 1, 9, 4], keep amounts at least "+n+". Sort the "+rows.length+" remaining values in "+(desc?"descending":"ascending")+" order."];
    },
  },
  9: {
    title:"Group three receipts",
    input:["Second food receipt",1,30,12],option:"Reset the food total on each receipt",
    run:(n,reset)=>["Food "+(reset?n:10+n)+" · Travel 8","The input total is "+(18+n)+". "+(reset?"Resetting erased the first food amount of 10.":"The two food amounts add to "+(10+n)+". The groups reconcile.")],
  },
  10: {
    title:"Import a helper more than once",
    input:["Import statements",1,6,3],option:"Run each in a separate Python process",
    run:(n,separate)=>[(separate?n:1)+" module initialization(s)",
      "There are "+n+" ordinary imports of the same module. "+(separate?"Each new process starts with its own module cache.":"A process normally reuses the module after the first successful import.")],
  },
  11: {
    title:"Deposit into one account",
    input:["Deposit to A",1,60,15],option:"Point B at the same instance",
    run:(n,same)=>["A · "+(50+n)+"   B · "+(same?50+n:50),
      same?"Both names refer to the same account. A deposit is visible through both names.":"Each account starts at 50. Only the instance that receives the method call changes."],
  },
  12: {
    title:"Handle an optional discount",
    input:["Discount on a price of 50",0,20,0],option:"Send None",
    run:(n,missing)=>[missing?"Discount missing":"Price · "+(50-n),
      missing?"The annotation permits absence. Decide how to handle None before subtracting.":"An explicit "+n+" is a number. Even zero can be a valid supplied value."],
  },
  13: {
    title:"Inspect a division at a breakpoint",
    input:["Number of people",0,8,0],option:"Guard zero before dividing",
    run:(n,guard)=>[n?"Share · "+(120/n).toFixed(2):guard?"Ask for a group size":"ZeroDivisionError",
      "At the breakpoint, bill = 120 and people = "+n+". "+(guard?"The guard exits early when people is zero.":"The next line attempts 120 ÷ "+n+".")],
  },
  14: {
    title:"Check a refactored price helper",
    input:["Original amount",10,90,30],option:"Forget the fee in the new module",
    run:(n,bug)=>[bug?"Regression · "+n:"Match · "+(n+5),
      "The original returns "+(n+5)+". The extracted helper returns "+(bug?n:n+5)+". Run the same example after each move."],
  },
  15: {
    title:"Save and reload a JSON value",
    input:["Invoice number",1,20,7],option:"Save it as a three-digit string",
    run:(n,str)=>[str?"Loaded text · “"+String(n).padStart(3,"0")+"”":"Loaded integer · "+n,
      "JSON on disk · "+JSON.stringify({id:str?String(n).padStart(3,"0"):n})+". Quoted digits preserve leading zeros."],
  },
  16: {
    title:"Open a settings file",
    input:["File state · 1 missing, 2 broken, 3 valid",1,3,2],option:"Handle only missing files",
    run:(n,only)=>[["","FileNotFoundError","JSONDecodeError","Settings loaded"][n],
      n===1?"Start a fresh file only if absence is expected.":n===2?(only?"The parse error reaches the caller.":"A separate handler preserves the damaged file for review."):"The read succeeds. No error handler runs."],
  },
  17: {
    title:"Test a total with a fee of 2",
    input:["Amount",0,20,8],option:"Simulate a missing fee",
    run:(n,bug)=>[bug?"Assertion failed":"Test passed",
      "Expected "+(n+2)+" from the example. The function returned "+(bug?n:n+2)+". Compare both values before changing the assertion."],
  },
  18: {
    title:"Run tests that append one record",
    input:["Test count",1,6,3],option:"Give each test a fresh list",
    run:(n,fresh)=>[(fresh?n:1)+" of "+n+" pass",
      "Each test expects one record after appending. The last test sees "+(fresh?1:n)+" record(s). "+(fresh?"Setup runs before every test.":"The shared list keeps earlier additions.")],
  },
  19: {
    title:"Import a tracker from test processes",
    input:["Fresh processes importing tracker",1,6,3],option:"Guard the interactive entry point",
    run:(n,guard)=>[(guard?0:n)+" unwanted prompts",
      guard?"The helper can be imported by all "+n+" tests without starting the menu.":"The top-level menu runs on each first import. A main guard separates startup from reusable functions."],
  },
  20: {
    title:"Fetch one of three documents",
    input:["Requested ID",1,6,4],option:"Require a sign-in that the caller lacks",
    run:(n,auth)=>[auth?"401 · Sign in":n<=3?"200 · Found":"404 · Missing",
      "GET /documents/"+n+". "+(auth?"This service checks identity before looking up records.":"The sample store contains IDs 1, 2 and 3.")],
  },
  21: {
    title:"Wait for the first reply byte",
    input:["Delay in seconds",1,9,5],option:"Server replies with an error",
    run:(n,error)=>[n>4?"Read timeout":error?"503 · Service busy":"200 · Received",
      n>4?"The 4 s read limit expires before any status arrives.":"A reply arrived after "+n+" s. "+(error?"Check the status before parsing success data.":"Now validate the reply body.")],
  },
  22: {
    title:"Build a route for user 7",
    input:["Result limit",1,10,3],option:"Omit the optional limit",
    run:(n,omit)=>["/users/7/docs"+(omit?"":"?limit="+n),
      "The path identifies user 7. This handler returns up to "+(omit?"5 documents using its default.":n+" documents using the query value.")],
  },
  23: {
    title:"Validate a quantity",
    input:["Units supplied",0,12,4],option:"Include an internal field in the stored row",
    run:(n,hidden)=>[n<1||n>10?"Rejected · Outside 1–10":JSON.stringify({quantity:n}),
      n<1||n>10?"Validation stops the write.":"The output model publishes only quantity. "+(hidden?"The internal field remains private.":"The record has no internal field.")],
  },
  24: {
    title:"Distinguish invalid from missing",
    input:["Document ID · minimum 1",0,5,0],option:"Return no records from storage",
    run:(n,empty)=>[!n?"422 · Invalid ID":empty||n>3?"404 · No document":"200 · Document",
      !n?"Input validation stops the request before the handler.":"The ID is valid. The handler searches "+(empty?"an empty store.":"IDs 1 through 3.")],
  },
  25: {
    title:"Read the two largest matches",
    input:["Minimum amount",0,20,8],option:"Sort smallest first",
    run:(n,asc)=>{
      const matches=[12,5,18,9].filter(x=>x>=n).sort((a,b)=>asc?a-b:b-a);
      return ["["+matches.slice(0,2).join(", ")+"]","WHERE keeps "+matches.length+" of [12, 5, 18, 9]. ORDER BY puts the "+(asc?"smallest":"largest")+" first. LIMIT keeps at most two."];
    },
  },
  26: {
    title:"Join two customers to orders",
    input:["Orders for A",1,8,3],option:"Use LEFT JOIN",
    run:(n,left)=>[(n+Number(left))+" joined rows",
      "A has "+n+" orders. B has none. "+(left?"B gets a row with a null order ID. COUNT(order_id) for B is zero.":"An inner join leaves B out entirely.")],
  },
  27: {
    title:"Preview a change to one record",
    input:["Rows in this practice table",2,12,5],option:"Limit the update to ID 1",
    run:(n,where)=>[(where?1:n)+" row(s) would change",
      where?"Only ID 1 matches. RETURNING id should report that row.":"An unrestricted update touches every row. Narrow the selection before writing."],
  },
  28: {
    title:"Borrow database connections",
    input:["Sequential requests",1,12,6],option:"Return each connection after use",
    run:(n,close)=>[(close?n:Math.min(n,4))+" requests served",
      "Four connections are available. "+(close?"Each finished request returns its connection to the pool.":Math.max(0,n-4)+" request(s) wait because earlier borrowers kept their connections.")],
  },
  29: {
    title:"Interrupt a transfer between accounts",
    input:["Transfer from A to B",1,50,20],option:"Roll back both steps together",
    run:(n,safe)=>["A · "+(safe?50:50-n)+"   B · 50",
      "The second write fails after debiting "+n+". "+(safe?"One transaction restores both opening balances.":"The first change already committed. The total falls below 100.")],
  },
  30: {
    title:"Link each document to the same tags",
    input:["Documents",1,10,4],option:"Add a third shared tag",
    run:(n,third)=>[n*(third?3:2)+" link rows",
      "Store "+n+" documents and "+(third?3:2)+" tags. The linking table contains one entry per document and tag pair."],
  },
  31: {
    title:"Delete a parent with child rows",
    input:["Documents linked to a user",0,8,3],option:"Use a cascading delete",
    run:(n,cascade)=>[n&&!cascade?"Delete refused":"Parent removed",
      cascade?n+" child records would also be deleted. Check the intended policy first.":n?"The foreign key protects the "+n+" linked documents.":"There are no linked documents to block removal."],
  },
  32: {
    title:"Introduce a required column",
    input:["Existing rows",0,12,5],option:"Fill existing values first",
    run:(n,fill)=>[n&&!fill?"Migration blocked":"Ready for NOT NULL",
      "The new column starts empty. "+(fill?"Supply valid values for "+n+" rows before enforcing the constraint.":n+" rows would violate the new rule.")],
  },
  33: {
    title:"Look up one exact identifier",
    input:["Rows in the table",10,500,100],option:"Choose a unique index lookup",
    run:(n,index)=>[(index?1:n)+" candidate table rows",
      index?"The matching index entry points to one row. Index traversal, storage and maintenance still cost work.":"A full scan checks "+n+" rows. Compare the plan and measured duration on real data."],
  },
  34: {
    title:"Rename a shared vendor",
    input:["Invoices for the same vendor",1,30,12],option:"Reference a vendor table",
    run:(n,link)=>[(link?1:n)+" name update(s)",
      link?"All "+n+" documents refer to one vendor record. Store any legally required historical name separately.":"Copying the current name into every document makes a rename touch every copy."],
  },
  35: {
    title:"Follow a fictional login",
    input:["Account ID · only 1 exists",1,3,1],option:"The submitted password matches",
    run:(n,match)=>[n===1&&match?"Session issued":"Sign-in failed",
      "This local model uses a simulated verification result. "+(n!==1?"There is no such account. The public failure stays the same.":match?"The password library reported a match.":"The password library rejected the credential.")],
  },
  36: {
    title:"Check a session at minute 15",
    input:["Minutes since issue",0,30,16],option:"Allow a valid refresh",
    run:(n,refresh)=>[n<15?"Access valid":refresh?"New access granted":"Sign in again",
      n<15?(15-n)+" minutes remain on the access token.":"The token expired at minute 15. "+(refresh?"A separately verified refresh allows renewal.":"No renewal is available.")],
  },
  37: {
    title:"Read a private document owned by user 2",
    input:["Session user ID",1,4,1],option:"Session has expired",
    run:(n,expired)=>[expired?"401 · Authentication required":n===2?"200 · Owner allowed":"403 · Forbidden",
      expired?"Verify identity before considering document access.":"Compare verified user "+n+" with stored owner 2. This example has no shared access."],
  },
  38: {
    title:"Check a private list with two test users",
    input:["Fictional records owned by B",1,10,3],option:"Limit results to caller A",
    run:(n,scope)=>[scope?"Pass · A sees 2 rows":"Fail · A sees "+(2+n)+" rows",
      "A owns two records. "+(scope?"B’s records stay outside the result.":"The test found "+n+" records from the other test account.")],
  },
  39: {
    title:"Review the response fields",
    input:["Internal fields on a sample record",1,8,4],option:"Return only two approved fields",
    run:(n,filtered)=>[(filtered?2:2+n)+" fields in the response",
      filtered?"Only ID and display name leave the service.":"The test detects "+n+" unnecessary fields. Apply an explicit response model."],
  },
  40: {
    title:"Count records left by API tests",
    input:["Tests inserting two records each",1,10,4],option:"Clean up after each test",
    run:(n,clean)=>[(clean?0:2*n)+" rows remain",
      clean?"Each test gets an empty database view after the preceding cleanup.":"The last test starts with "+(2*(n-1))+" unexpected rows. Isolate the fixtures."],
  },
  41: {
    title:"Rebuild after source-only changes",
    input:["Code edits after first build",1,10,4],option:"Install dependencies before copying source",
    run:(n,cache)=>[(cache?1:1+n)+" dependency installation(s)",
      "Assume the base and dependency list stay fixed and build cache is available. "+(cache?"The layer is reused "+n+" times.":"Every source change invalidates the earlier copy layer and the steps after it.")],
  },
  42: {
    title:"Start the API while the database loads",
    input:["Database ready after seconds",1,12,7],option:"Wait for the readiness check",
    run:(n,wait)=>["First query at "+(wait?Math.max(2,n):2)+" s",
      !wait&&n>2?"The API asks before the database is ready. The first query fails.":"The database is ready by the time the API sends its first query."],
  },
  43: {
    title:"Estimate an automated test run",
    input:["Tests taking 2 seconds each",1,20,8],option:"Reuse cached dependencies",
    run:(n,cache)=>[(2*n+(cache?3:30))+" seconds total",
      "In this simulation setup takes "+(cache?3:30)+" s. Tests still take "+2*n+" s. A cache avoids setup work while all tests run."],
  },
  44: {
    title:"Start a job with required settings",
    input:["Settings supplied out of 4",0,4,3],option:"One supplied value is blank",
    run:(n,blank)=>{
      const ready=Math.max(0,n-Number(blank));
      return [ready===4?"Ready":"Startup stopped",(4-ready)+" value(s) missing or blank. Report missing names without printing any values."];
    },
  },
  45: {
    title:"Watch a practice budget of $10",
    input:["Days at $2 per day",1,10,6],option:"Enable a warning at 80%",
    run:(n,alert)=>["$"+(2*n)+" estimated spend",
      alert&&n>=4?"The simulated warning threshold was reached. Spending continues until the resource stops.":alert?"The warning is scheduled for $8 in this example.":"The warning is disabled. Spending still accrues."],
  },
  46: {
    title:"Use a private download link",
    input:["Minutes since issue",0,20,8],option:"Request another object",
    run:(n,other)=>[n>=10||other?"Request denied":"Download permitted",
      "This sample link covers one object for 10 minutes. "+(other?"The requested key differs from the signed one.":n>=10?"The time window has closed.":"The key and time window match.")],
  },
  47: {
    title:"Recover from a database snapshot",
    input:["Hours since the last snapshot",1,24,8],option:"Replay changes through one hour ago",
    run:(n,replay)=>[(replay?1:n)*10+" recent rows missing",
      "Assume ten writes per hour and a snapshot "+n+" hours ago. "+(replay?"The available log fills all but the last hour.":"A snapshot alone cannot include later writes.")],
  },
  48: {
    title:"Roll out image version 3",
    input:["Running tasks",1,8,4],option:"Replace old tasks with the tested image",
    run:(n,deploy)=>[(deploy?n:0)+" of "+n+" tasks on v3",
      deploy?"The replacement tasks refer to the tested version. Verify health and settings before routing users.":"Uploading an image alone leaves existing tasks on version 2."],
  },
  49: {
    title:"Read a release health window",
    input:["Failed requests out of 100",0,10,3],option:"The new health check fails",
    run:(n,unhealthy)=>[unhealthy||n>2?"Pause rollout":"Continue observing",
      "This example allows up to two failures and requires a passing check. "+n+"% failed. "+(unhealthy?"Inspect the new task’s logs.":"The health check passes.")],
  },
};
