import data from "./lessons.json";
import type {CodeExercise, Question, Progress} from "@/lib/types";

// Separate numeric ranges keep existing Supabase keys valid on every device.
export const offset = 200, reviewOffset = 40, base = "/system-design";
export const weekNames = [
  "Requirements & progress sync", "API contracts & code design", "SQL & concurrency", "Offline sync & retries",
  "Capacity & performance", "Caching & reservations", "Queues & delivery", "Incidents & release safety",
  "Retrieval & permissions", "Model cost & reliability", "Engineering with AI", "Interview simulations"
];
export const projects = [
  ["Progress sync", "Design offline updates that preserve completed work and conflicting drafts.", "Include a request trace, revision policy, replay test and a measurable freshness target."],
  ["Ticket booking", "Prove that two buyers cannot claim the last seat, then recover from an outage.", "Include a concurrency test, before-and-after measurements, event trace and rollback criteria."],
  ["AI tutor", "Defend a tutor that answers from authorized evidence under a time and cost budget.", "Include a permission test, model comparison, failure demo and a recorded or written design defense."]
];
export const weekOfDesign = (n:number) => Math.ceil(n/3);
export const systems = data.map(item => ({
  ...item, skill:weekNames[weekOfDesign(item.n)-1],
  exercise: {...item.exercise, kind:"code", mode:"script"} satisfies CodeExercise,
  practice:item.topics.map(t=>t.q)
}));
export type SystemLesson = typeof systems[number];
export const weekLessons = (week:number)=>systems.slice((week-1)*3,week*3);
export const stageDone = (lesson:SystemLesson,p:Progress,step:number) => {
  if (p.finished_at) return true;
  const passed = (questions:Question[], prefix:string) => questions.every((q,i)=>p.answers[prefix+i]===q.right);
  switch(step) {
    case 0:return passed(lesson.practice,"t");
    case 1:return p.code_done;
    case 2:return !!(p.proof.trim() && p.tasks.twist && p.tasks.reviewed);
    case 3:return passed(lesson.check,"c");
    case 4:return !!p.explanation.trim();
    default:return false;
  }
};
export const drills = [
  ["Sets", "Given two unordered lists of completed lesson IDs, return the distinct IDs missing on the phone in ascending order.", "Laptop [3,1,3,2], phone [1,4] → [2,3].", "Subtract sets, then sort the difference. Expected linear set work plus O(k log k) to order k results."],
  ["Maps", "Given an ordered list of partial edits to a profile, apply only supplied fields. Preserve explicit empty strings.", "Start {a:1,b:2}, edits [{a:0},{b:''}] → {a:0,b:''}.", "Copy the initial map and update its entries in sequence. Work grows with the number of supplied fields."],
  ["Intervals", "Merge overlapping maintenance windows. Treat touching endpoints as continuous.", "[[5,8],[1,3],[3,6],[10,11]] → [[1,8],[10,11]].", "Sort by start time. Extend the last merged interval or append a new one. Sorting dominates at O(n log n)."],
  ["Deque", "Maintain the latest three distinct operation IDs. Ignore repeats without changing order.", "A B A C D → B C D.", "Use a queue for eviction and a set for current membership. Remove evicted IDs from both. Expected constant work per event."],
  ["Binary search", "Return the first index whose sorted time is at least the requested timestamp. Return the length if none qualifies.", "Times [1,2,2,7], target 2 → 1.", "Keep a half-open search interval. Move the high bound to the midpoint on equality. O(log n)."],
  ["Two pointers", "Find any pair of distinct seats in a sorted price list totaling the budget. Use each position once.", "[15,25,40,70], budget 65 → 25 and 40.", "Move inward from both ends. Advance the lower pointer when the sum is too small. O(n) time."],
  ["Heap", "Merge three sorted delivery logs, retaining equal times.", "[1,7], [1,3], [2] → [1,1,2,3,7].", "Store one head per log in a min-heap. Replace each popped head from its log. O(n log k) for k streams."],
  ["Sliding window", "Find the highest number of failed requests in any three consecutive one-minute buckets.", "[1,3,0,5,1] → 8.", "Sum the first window, then add the entering bucket and subtract the leaving one. O(n) time and O(1) extra space."],
  ["Graph search", "Find every downstream cache that depends on a revoked source. Ignore repeated visits and handle cycles.", "A → B and C, B → C, C → A. Starting at A returns B and C.", "Use BFS with a visited set seeded by A. Visit each reachable node and edge once."],
  ["Prefix sums", "Preprocess daily model costs for repeated inclusive range queries.", "[3,5,2,7], days 2 through 4 → 14.", "Start a prefix array with zero. Subtract prefix[1] from prefix[4]. O(n) setup and O(1) per query."],
  ["Call graph", "Return the shortest dependency path between an entry point and a failing module in an unweighted graph.", "A → B → D and A → D. Return A, D.", "Breadth-first search discovers fewest-edge paths first. Store parents and reconstruct backward."],
  ["Top k", "Return the two most frequent failure types with alphabetical tie-breaking. Explain a streaming alternative.", "B A C A B → A, B.", "Count by type and sort distinct names by negative count then name. Use a bounded heap for selection when there are many types."]
];
