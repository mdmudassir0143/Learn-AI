import type { CodeExercise } from "@/lib/types";

// Small, offline checks for the calculation or control flow behind each lab.
function drill(signature: string, text: string, hint: string, body: string, ...cases: string[]): CodeExercise {
  const start = "def " + signature + ":\n    ";
  return {
    kind: "code", title: "Test the idea in Python", file: "experiment.py",
    mode: "script", runLabel: "Run checks", text, hints: [hint],
    starter: start + "pass\n", answer: start + body.replaceAll("\n", "\n    ") + "\n",
    runs: [{ checks: cases.map(test => ({ test, say: "Check this case: " + test })) }],
  };
}

export const drills: Partial<Record<number, CodeExercise>> = {
  50: drill("mix(weights, values)", "Return the weighted sum of equally long lists. Weights already sum to one.", "Pair values with zip, then add the products.",
    "return sum(w * x for w, x in zip(weights, values))", "mix([.75,.25],[8,4]) == 7", "mix([0,1],[8,4]) == 4", "mix([.5,.5],[8,4]) == 6"),
  51: drill("fits(limit, fixed, evidence, reserve)", "Return whether the instructions, evidence and answer allowance fit together.", "Exactly filling the window is allowed.",
    "return fixed + evidence + reserve <= limit", "fits(100,20,60,20) is True", "fits(100,20,61,20) is False"),
  52: drill("leaks(dev, test)", "Return the set of vendor IDs present in both input lists.", "Intersect two sets.",
    "return set(dev) & set(test)", "leaks(['A','B'],['C']) == set()", "leaks(['A','B','A'],['A']) == {'A'}"),
  53: drill("retry(status, left, delay, remaining)", "Retry 429 or 503 only with attempts left and enough time after the wait. Durations are seconds.", "Use a strict time comparison.",
    "return status in (429, 503) and left > 0 and delay < remaining", "retry(429,1,1,2)", "not retry(400,1,1,4)", "not retry(503,1,3,3)", "not retry(429,0,0,1)"),
  54: drill("p95(times)", "Return the nearest-rank 95th percentile of a nonempty list without mutating it.", "Use math.ceil and a zero-based index.",
    "from math import ceil\nreturn sorted(times)[ceil(.95 * len(times))-1]", "p95([30,20,10]) == 30", "p95(list(range(20,0,-1))) == 19"),
  56: drill("balances(subtotal, tax, total)", "Return None for unknown tax. Otherwise check equality in minor units.", "Zero and None differ.",
    "return None if tax is None else subtotal + tax == total", "balances(50,0,50) is True", "balances(50,None,50) is None", "balances(50,3,55) is False"),
  58: drill("scores(tp, fp, fn)", "Return a tuple of precision, recall and F1. Return None for each undefined ratio.", "F1 is 2tp divided by (2tp + fp + fn).",
    "def ratio(a,b):\n    return a/b if b else None\nreturn ratio(tp,tp+fp), ratio(tp,tp+fn), ratio(2*tp,2*tp+fp+fn)",
    "scores(8,2,4) == (0.8,8/12,16/22)", "scores(0,0,2) == (None,0,0)", "scores(0,0,0) == (None,None,None)"),
  60: drill("cosine(a, b)", "Return cosine similarity. Use None for a zero vector or a dimension mismatch.", "Divide the dot product by the product of the lengths.",
    "if len(a) != len(b): return None\nd = (sum(x*x for x in a)*sum(y*y for y in b))**.5\nreturn sum(x*y for x,y in zip(a,b))/d if d else None",
    "cosine([1,0],[3,0]) == 1", "cosine([0,1],[1,0]) == 0", "cosine([0,0],[1,1]) is None", "cosine([1],[1,2]) is None", "cosine([1],[-1]) == -1"),
  63: drill("fuse(lists)", "Return IDs sorted by decreasing fused score. Each list contains unique IDs. Break ties alphabetically.", "Add 1/(60 + rank) with ranks starting at one.",
    "s = {}\nfor group in lists:\n    for rank, key in enumerate(group,1):\n        s[key] = s.get(key,0) + 1/(60+rank)\nreturn sorted(s,key=lambda k:(-s[k],k))",
    "fuse([['A','B'],['C','B']]) == ['B','A','C']", "fuse([['Z','A'],[]]) == ['Z','A']", "fuse([]) == []"),
  64: drill("recall5(found, relevant)", "Return the fraction of distinct relevant IDs in the first five hits or None for no labels.", "Use set intersection after slicing.",
    "gold = set(relevant)\nreturn len(set(found[:5]) & gold)/len(gold) if gold else None",
    "recall5([1,1,2,3,4,5],[1,5]) == .5", "recall5([1],[]) is None", "recall5([],[1]) == 0"),
  66: drill("input_cost(total, cached, full_rate, cache_rate)", "Compute cost with rates per million tokens. Reject impossible cached counts with ValueError.", "Subtract cached tokens before applying the full rate.",
    "if not 0 <= cached <= total: raise ValueError()\nreturn ((total-cached)*full_rate + cached*cache_rate)/1_000_000",
    "input_cost(1000,600,5,1) == .0026", "input_cost(500000,0,2,1) == 1", "raises(lambda: input_cost(10,11,2,1)) is not None"),
  67: drill("has_span(pages, key, quote)", "Check that a nonblank exact quote occurs on the specified page. This is only the first citation check.", "Check the ID before accessing the text.",
    "return key in pages and bool(quote.strip()) and quote in pages[key]", "has_span({1:'Total 90'},1,'90')", "not has_span({1:'Total 90'},2,'90')", "not has_span({1:'Total 90'},1,' ')"),
  71: drill("false_passes(human, judge)", "Count cases the judge accepted and a human rejected. Both lists contain matching Boolean labels.", "Pair labels at the same position.",
    "return sum(1 for h,j in zip(human,judge) if j and not h)", "false_passes([False,True],[True,False]) == 1", "false_passes([True,True],[False,True]) == 0"),
  76: drill("adapter(m, n, rank)", "Return the parameter count of the two trainable low-rank factors, excluding biases.", "Add the sizes of an m by r matrix and an r by n matrix.",
    "return rank * (m+n)", "adapter(1024,1024,8) == 16384", "adapter(3,5,2) == 16"),
  86: drill("run(actions, limit)", "Read lookup or finish actions in order. Return (status, lookup_count). Stop before dispatch past the cap. Use done, invalid, limit or incomplete.", "Check finish and unknown names before dispatch.",
    "count = 0\nfor a in actions:\n    if a == 'finish': return 'done', count\n    if a != 'lookup': return 'invalid', count\n    if count >= limit: return 'limit', count\n    count += 1\nreturn 'incomplete', count",
    "run(['lookup','finish'],1) == ('done',1)", "run(['lookup']*5,2) == ('limit',2)", "run(['other'],3) == ('invalid',0)", "run([],3) == ('incomplete',0)"),
  89: drill("allowed(steps, time_left, budget, estimate)", "Allow an action only if steps and time remain and its nonnegative estimate fits the budget.", "An exact budget match is permitted.",
    "return steps > 0 and time_left > 0 and 0 <= estimate <= budget", "allowed(1,1,5,5)", "not allowed(0,1,5,1)", "not allowed(1,0,5,1)", "not allowed(2,2,1,2)"),
  93: drill("record(store, key, value)", "Store a first result and return 'new'. Return 'repeat' for the same payload or 'conflict' for changed data. Preserve the first value.", "Test membership before assigning.",
    "if key in store: return 'repeat' if store[key] == value else 'conflict'\nstore[key] = value\nreturn 'new'",
    "record({},'a',1) == 'new'", "record({'a':1},'a',1) == 'repeat'", "(lambda d: record(d,'a',2)=='conflict' and d['a']==1)({'a':1})", "(lambda d: record(d,'a',1)=='new' and d['a']==1)({})"),
  108: drill("cost_per_success(costs, successes)", "Include failed attempts in total spend. Return None if no task succeeded.", "Use the provided count of successes as denominator.",
    "return sum(costs)/successes if successes else None", "cost_per_success([1,2,3],2) == 3", "cost_per_success([2],0) is None", "cost_per_success([0],1) == 0"),
};
