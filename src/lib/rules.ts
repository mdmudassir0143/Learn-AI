import type { Lesson, PracticeAnswer, Progress, Question } from "./types";

export const STEPS = ["Learn", "Code", "Build", "Check", "Finish"] as const;
export const LEVELS = ["Not started", "Started", "Familiar", "Proficient", "Mastered"] as const;

export const EMPTY: Progress = {
  step: 0, topic: 0, answers: {}, tasks: {}, code: null, code_done: false,
  proof: "", explanation: "", note: "", answer_shown: false, finished_at: null,
};

/** True when a step's own work is complete. Finish means the explanation is written. */
export function stepDone(lesson: Lesson, p: Progress, step: number): boolean {
  if (p.finished_at) return true;
  switch (step) {
    case 0: return lesson.topics.every((t, i) => p.answers["t" + i] === t.q.right);
    case 1: return p.code_done;
    case 2:
      if (lesson.n <= 49 && p.tasks.online)
        return !!(p.tasks.recorded && p.tasks.compared && p.tasks.reflected && p.proof.trim());
      return lesson.build.tasks.every((_, i) => p.tasks[i]) && (!lesson.build.proof || p.proof.trim().length > 0);
    case 3: return lesson.check.every((q, i) => p.answers["c" + i] === q.right);
    default: return p.explanation.trim().length > 0;
  }
}

/** A lesson opens when the one before it is finished. */
export const isOpen = (n: number, finished: Set<number>) => n === 1 || finished.has(n) || finished.has(n - 1);

export const canFinish = (lesson: Lesson, p: Progress, finished: Set<number>) =>
  !p.finished_at && isOpen(lesson.n, finished) && STEPS.every((_, i) => stepDone(lesson, p, i));

/** First lesson not finished yet. */
export function nextLesson(finished: Set<number>): number {
  let n = 1;
  while (finished.has(n)) n++;
  return n;
}

export const started = (p: Progress | undefined) =>
  !!p && (p.step > 0 || p.topic > 0 || p.code !== null || p.proof !== "" || p.explanation !== "" || Object.keys(p.answers).length > 0 || Object.keys(p.tasks).length > 0);

/** The little that every page needs to know about a written lesson. */
export type Summary = Pick<Lesson, "n" | "title" | "skill" | "practice"> & {reading?: string};

const questionId = (n: number, i: number) => `${n}-${i}`;

export function shuffledIndices(size: number, random = Math.random) {
  const order = Array.from({ length: size }, (_, i) => i);
  for (let i = size - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

export function shuffleQuestion(q: Question): Question {
  const order = shuffledIndices(q.options.length);
  return { ...q, options: order.map(i => q.options[i]), right: order.indexOf(q.right) };
}

const DAY = 86_400_000;
const intervals = [3, 7, 14, 30];
type History = { at: number; dueAt: number; passes: number };

// An early repeat cannot advance a question or postpone its due date.
function history(answers: PracticeAnswer[]) {
  const result = new Map<string, History>();
  for (const a of [...answers].sort((a,b) => Date.parse(a.answered_at) - Date.parse(b.answered_at))) {
    const at = Date.parse(a.answered_at), prev = result.get(a.question);
    if (!Number.isFinite(at) || (a.correct && prev && at < prev.dueAt)) continue;
    const passes = a.correct ? (prev?.passes ?? 0) + 1 : 0;
    const wait = passes ? intervals[Math.min(passes,intervals.length)-1] : 1;
    result.set(a.question, { at, dueAt: at + wait * DAY, passes });
  }
  return result;
}

export function skillLevels(lessons: Summary[], progress: Record<number, Progress>, answers: PracticeAnswer[],
  evidence: Record<string,{done: boolean; link: string}> = {}) {
  const records = history(answers);
  return [...new Set(lessons.map(l => l.skill))].map(name => {
    const own = lessons.filter(l => l.skill === name);
    const finished = own.filter(l => progress[l.n]?.finished_at);
    const rebuild = "rebuild-" + own[0].n;
    const complete = finished.length === own.length;
    const independent = evidence[rebuild]?.done && evidence[rebuild].link.trim().length > 0;
    const passes = finished.flatMap(l => l.practice.map((_, i) => records.get(questionId(l.n, i))?.passes));
    let level = own.some(l => started(progress[l.n])) ? 1 : 0;
    if (finished.length) {
      const usedAnswer = finished.some(l => progress[l.n].answer_shown);
      level = passes.some(v => v === 0) || (usedAnswer && !passes.every(v => v)) ? 2 : 3;
      if (complete && independent && passes.length >= 2 && passes.every(v => v && v >= 3)) level = 4;
    }
    return { name, level, rebuild, complete };
  });
}

export type PracticeItem = { id: string; skill: string; lesson: number; q: Question; due: boolean; dueAt: number };

export function practiceQueue(lessons: Summary[], progress: Record<number, Progress>, answers: PracticeAnswer[], now = Date.now()): PracticeItem[] {
  const records = history(answers);
  return lessons.filter(l => progress[l.n]?.finished_at).flatMap(l => l.practice.map((q,i) => {
    const id = questionId(l.n,i), dueAt = records.get(id)?.dueAt ?? 0;
    return { id, skill: l.skill, lesson: l.n, q, due: dueAt <= now, dueAt };
  })).sort((a,b) => a.dueAt - b.dueAt);
}

/** A round of practice, oldest first, from one skill or from all of them. */
export function pickPractice(lessons: Summary[], progress: Record<number, Progress>, answers: PracticeAnswer[], count = 4, skill?: string): PracticeItem[] {
  return practiceQueue(lessons, progress, answers).filter((i) => !skill || i.skill === skill).slice(0, count);
}

/** How many questions from finished lessons are waiting. */
export function duePractice(lessons: Summary[], progress: Record<number, Progress>, answers: PracticeAnswer[], now = Date.now()): number {
  return practiceQueue(lessons, progress, answers, now).filter((i) => i.due).length;
}

/** Whole days until the next question that is not due yet comes back, or null when there is none. */
export function daysUntilNext(lessons: Summary[], progress: Record<number, Progress>, answers: PracticeAnswer[], now = Date.now()): number | null {
  const waits = practiceQueue(lessons, progress, answers, now).filter(i => !i.due).map(i => i.dueAt - now);
  return waits.length ? Math.max(1, Math.ceil(Math.min(...waits) / DAY)) : null;
}
