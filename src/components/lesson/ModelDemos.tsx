import { useState } from "react";

export function ModelDemo({ at }: { at: number }) {
  const [alternate, swap] = useState(false);
  const [chosen, choose] = useState(-1);
  const [token, select] = useState(0);
  const [weight, adjust] = useState(50);
  const parts = alternate ? ["IN","V","-","00","7"] : ["INV","-","007"];
  const scores = alternate ? [28,72] : [72,28];
  const options = at === 0 ? ["A","B","Same count"] : ["paid","due"];
  const right = at === 0 ? 0 : Number(alternate);
  const feedback = at === 0
    ? ["A keeps 007 together. It uses three tokens and B uses five.", "Count the pieces in each split. A token can contain several digits."]
    : ["Exactly. Swap the scores and try again. Check the receipt to verify payment.", "Try the word with the higher score."];
  return <div className="topicGrid experiment">
    <section className="col">
      <p className="eyebrow">Topic {at+1} of 3</p>
      <h2>{["What is a token?", "Attention weights", "Predict the next word"][at]}</h2>
      <p className="read">{at === 0 ? <>A model reads text in pieces called <strong>tokens</strong>. Try the two sample vocabularies to see how each one splits <strong>INV-007</strong>. Tap a piece to inspect it.</> :
        at === 1 ? <>Attention lets a model give some tokens more influence. Token A carries <strong>8</strong> and token B carries <strong>4</strong>. Give A more weight and watch the result move toward 8.</> :
        <>In this example the model always picks the word with the highest score. Change the scores and see how the sentence ends.</>}</p>
      <h3>{["Which split uses fewer tokens?", "Can you make the result equal 7?", "Which word will the model pick?"][at]}</h3>
      {at === 1 ? <p role="status">{weight === 75 ? "You found it! A contributes 6 and B adds 1." : "Move the slider or tap + and − to change the weights."}</p> :
        <><div className="choices">{options.map((option,i) => <button key={option} aria-pressed={chosen===i} onClick={()=>choose(i)}>{option}</button>)}</div>
          {chosen >= 0 && <p role="status">{feedback[chosen === right ? 0 : 1]}</p>}</>}
    </section>
    <section className="demo col">
      {at === 0 && <>
        <div className="row between"><h3>Split the invoice ID</h3><span className="small soft">7 characters</span></div>
        <div className="choices switch">{["Vocabulary A", "Vocabulary B"].map((v,i)=><button key={v} aria-pressed={Number(alternate)===i} onClick={()=>{swap(!!i);select(0)}}>{v}</button>)}</div>
        <div className="pieces">{parts.map((part,i)=><button key={part} aria-pressed={i===token} onClick={()=>select(i)}>{part}</button>)}</div>
        <p className="small soft" role="status">Token {token+1} of {parts.length} · {parts[token].length} {parts[token].length===1 ? "character" : "characters"}</p>
      </>}
      {at === 1 && <>
        <div className="row between"><strong>A · {weight}%</strong><strong>B · {100-weight}%</strong></div>
        <div className="slider"><button aria-label="Decrease A" disabled={!weight} onClick={()=>adjust(weight-5)}>−</button><input type="range" aria-label="Weight of A" value={weight} min={0} max={100} step={5} onChange={e=>adjust(+e.target.value)} /><button aria-label="Increase A" disabled={weight===100} onClick={()=>adjust(weight+5)}>+</button></div>
        <output>{weight}% × 8 + {100-weight}% × 4 = <strong>{(400+weight*4)/100}</strong></output>
      </>}
      {at === 2 && <>
        <div className="row between"><h3>The invoice is …</h3><button onClick={()=>{swap(!alternate);choose(-1)}}>Swap scores</button></div>
        {scores.map((score,i)=><div key={i}><div className="row between"><b>{options[i]}</b>{score}%</div><div className="bar"><span style={{width:score+"%"}} /></div></div>)}
      </>}
    </section>
  </div>;
}

const receipts = [[900,900],[760,670],[320,320]];
export function ReceiptPractice() {
  const [index, setIndex] = useState(0), [answer, setAnswer] = useState<boolean>();
  const [source, guess] = receipts[index];
  const correct = answer === (source === guess);
  return <section className="demo col">
    <p className="eyebrow">Receipt {index+1} of 3</p>
    <h3>Receipt total ₹{source} · Model prediction ₹{guess}</h3>
    <div className="choices">{["Accept","Flag for review"].map((label,i)=><button key={label} aria-pressed={answer===!i} onClick={()=>setAnswer(!i)}>{label}</button>)}</div>
    {answer !== undefined && <p role="status">{correct ? "Correct. " : "Look again. "}{source === guess ? "The totals match." : "The model swapped two digits."}</p>}
    {correct && <button onClick={()=>{setAnswer(undefined);setIndex((index+1)%3)}}>{index===2?"Try again":"Next receipt"}</button>}
  </section>;
}
