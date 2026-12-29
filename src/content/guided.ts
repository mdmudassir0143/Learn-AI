import type { Lesson, Topic, CodeExercise, Question } from "@/lib/types";
import { weekOf, planned, TOTAL } from "@/lib/course";
import { LABS, type Lab } from "./labs";
import examples from "./cases.json";
import { integrations } from "./integrations";

type Case = (typeof examples)["50"][number];
const byLesson: Record<string,Case[]> = examples;
const nameOf = (c: Case) => c.label.toLowerCase().replace(/[^a-z0-9]+/g, "_");
const signature = (c: Case) => nameOf(c) + "(" + c.args.replaceAll(",",", ") + ")";
const call = (c: Case, i:number) => nameOf(c) + "(" + c.examples[i].call + ")";
const define = (c: Case, expression = c.expr) => "def " + signature(c) + ":\n    return " + expression;
const run = (c: Case, i:number, broken=false) =>
  define(c,broken ? c.bug : c.expr) + "\n\nprint(repr(" + call(c,i) + "))";
const summary = (s:string) => s.split(/(?<=\.) (?=[A-Z])/)[0];
const assignment = (c:Case,i:number) => c.args + " = " + c.examples[i].call;
const result = (c:Case,i:number):Question => {
  const sample = c.examples[i];
  const choices = [...new Set([sample.out, sample.bad,...c.examples.map(e=>e.out),c.examples[0].bad])].slice(0,3);
  return { ask: "What should " + call(c,i) + " return?", options:choices, right:0,
    why: c.idea + " With " + assignment(c,i) + ", the result is " + sample.out + "." };
};

function topic(lab:Lab, c:Case, i:number, cases:Case[]):Topic {
  const a=c.examples[0], b=c.examples[1], next=cases[(i+1)%3];
  const bind=c.args.replaceAll(",",", ") + " = " + a.call;
  const example=bind + "\nresult = " + c.expr + "\nprint(repr(result))";
  const comparison = a.out===b.out ? "The input changes but the result stays the same. Identify which part of the rule makes that possible." :
    "Changing the input from " + a.call + " to " + b.call + " changes the result from " + a.out + " to " + b.out + ".";
  const q=result(c,2);
  return {
    short:c.label, head:c.label,
    concept:[c.idea, [lab.idea, lab.experiment, lab.build][i]],
    why:c.fix, whyCode:call(c,0)+"  # predict the result",
    example, walk:[
      [[0],"Match the inputs to their Python types in order. Here you have " + c.types + "."],
      [[1],"Substitute the values from the first line. Evaluate " + c.trace + " before revealing the result."],
      [[2],"The result is " + a.out + ". repr makes strings, empty containers and missing values visible."],
    ],
    realTitle:c.label.toLowerCase(),real:"Wrap the rule in a function so the same code can handle a second input. Predict the return value for "+call(c,1)+".",
    realCode:run(c,1),realNote:comparison,
    uses:["Predict the result for "+call(c,2), "Try "+c.bug+" on the original input. Which assumption changed?", "Explain how "+c.label.toLowerCase()+" fits alongside "+next.label.toLowerCase()+" in "+lab.title+"."],
    slip:"The following version returns a different result on the original input. Find the expression that changes the outcome.",
    slipCode:run(c,0,true),slipSee:a.bad+" instead of "+a.out,slipFix:"Replace "+c.bug+" with "+c.expr+". "+c.fix,
    q,remember:summary(c.idea),link:{name:lab.resource.name,url:lab.resource.url,time:"10 minutes on "+c.label.toLowerCase()},
    checks:{example:{prints:a.out},real:{prints:b.out},slip:{prints:a.bad}},
    interactive:{source:run(c,0),alternate:run(c,1),broken:run(c,0,true),target:a.out},
  };
}

function codingTask(lab:Lab,cases:Case[]): CodeExercise {
  const variant=lab.n%3;
  const task=[
    "Find the bug in each function. First predict which example will fail, then run the checks and repair the expressions.",
    "Write each function from the description and example in the comments. Replace the ellipses with your own expressions.",
    "Review the first function, repair the second and implement the third. Try the sample inputs before running all the checks."
  ][variant];
  const assemble=(starter:boolean)=>cases.map((c,i)=>{
    const expression = !starter || (variant===2 && i===0) ? c.expr :
      variant===1 || (variant===2 && i===2) ? "..." : c.bug;
    const guide = "# "+(i+1)+". "+c.label+"\n# "+summary(c.idea)+"\n# "+call(c,0)+" should return "+c.examples[0].out;
    return guide+"\n"+define(c,expression);
  }).join("\n\n")+"\n\n"+cases.map(c=>"print("+call(c,0)+")").join("\n")+"\n";
  return { kind:"code", title:["Find three bugs","Write three functions","Review, repair and extend"][variant], file:"lesson_"+lab.n+".py",
    text:task+" Keep the names and parameters. Each function must work for three different inputs.",
    starter:assemble(true), answer:assemble(false), hints:cases.map(c=>c.label+". "+c.fix), mode:"script",runLabel:"Run checks",
    runs:[{checks:cases.flatMap(c=>c.examples.map((e,i)=>({say:"Expected "+call(c,i)+" to return "+e.out+". "+summary(c.fix),
      test:"repr("+call(c,i)+") == "+JSON.stringify(e.out)})))}] };
}

export const GUIDED:Lesson[]=LABS.map(lab=>{
  const {n,skill,title}=lab, w=weekOf(n), cases=byLesson[n];
  const [a,b,c]=cases, later=n<TOTAL?planned(n+1):undefined;
  const exercise=lab.exercise ? {...lab.exercise,hints:[summary(lab.idea),...lab.exercise.hints,
    "Check this boundary before revealing the answer. "+lab.exercise.runs![0].checks.at(-1)!.test]} : codingTask(lab,cases);
  const intro = "Start with the simulation below. In the section marked “"+b.label+"”, change the call from "+call(b,0)+" to "+call(b,1)+". Predict what will happen before running it again.";
  const task = w.n%2===0 && w.lessons.at(-1)?.n===n ?
    "Start with a fresh file. Rebuild one rule for a new example without help, then compare with the reference." :
    "Compare both runs of "+nameOf(b)+". Explain why the result changed or stayed the same.";
  const first=c.examples[0];
  const practice:Question[]=[lab.practice[0],result(a,1),{
    ask:"Which expression implements the rule for "+b.label.toLowerCase()+" when "+assignment(b,0)+"?",
    options:[b.expr,b.bug],right:0,why:b.fix
  }];
  return {n,title,skill, topics:cases.map((item,i)=>topic(lab,item,i,cases)),
    restText:lab.idea, later:later?[{name:later.title,why:later.know[0],when:"Lesson "+(n+1)}]:[],
    skip:[{name:w.skip,why:"Keep the remaining project time for the weekly goal. "+w.goal}],
    exercise,build:{title:integrations[n].name,text:intro,needsComputer:false,
      tasks:["Run all three examples and record the original output of "+call(b,0)+".",task,
        "Save the result. Explain what this simulation leaves untested about the full project."],
      proof:{label:"Evidence for lesson "+n,help:"Include the inputs, observed results and your decision. If you completed the full project, add the portfolio evidence above."}},
    workshop:{source:cases.map(c=>"# "+c.label+"\n"+define(c)+"\nprint("+call(c,0)+")").join("\n\n")+"\n",
      experiment:lab.experiment,project:lab.build,proof:lab.proof,reference:integrations[n]},
    check:[lab.test,{ask:"A teammate got "+first.bad+" for "+call(c,0)+". Which replacement fixes it?",
      options:[c.expr,c.bug],right:0,why:c.fix}],
    explain:"How did "+a.label.toLowerCase()+" affect your result? Explain the role of "+b.label.toLowerCase()+" and show when "+c.label.toLowerCase()+" could change your decision.",
    practice};
});
