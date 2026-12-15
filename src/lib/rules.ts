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
    case 2: return lesson.build.tasks.every((_, i) => p.tasks[i]) && (!lesson.build.proof || p.proof.trim().length > 0);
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
  !!p && (p.step > 0 || p.topic > 0 || p.code !== null || p.explanation !== "" || Object.keys(p.answers).length > 0 || Object.keys(p.tasks).length > 0);

/** The little that every page needs to know about a written lesson. */
export type Summary = Pick<Lesson, "n" | "title" | "skill" | "practice">;

const questionId = (n: number, i: number) => `${n}-${i}`;

/** Level 0 to 4 for every skill that has a written lesson. */
export function skillLevels(lessons: Pick<Lesson, "n" | "skill">[], progress: Record<number, Progress>, answers: PracticeAnswer[]) {
  const skills = [...new Set(lessons.map((l) => l.skill))];
  const ordered = [...answers].sort((a, b) => a.answered_at.localeCompare(b.answered_at));
  return skills.map((name) => {
    const own = lessons.filter((l) => l.skill === name);
    const finished = own.filter((l) => progress[l.n]?.finished_at);
    if (!finished.length) return { name, level: own.some((l) => started(progress[l.n])) ? 1 : 0 };
    let level = finished.some((l) => progress[l.n].answer_shown) ? 2 : 3;
    let right = 0, wrong = 0;
    for (const a of ordered) {
      if (!own.some((l) => a.question.startsWith(l.n + "-"))) continue;
      if (a.correct) { right++; wrong = 0; } else { wrong++; right = 0; }
      if (right === 2) { level = Math.min(4, level + 1); right = 0; }
      if (wrong === 2) { level = Math.max(1, level - 1); wrong = 0; }
    }
    return { name, level };
  });
}

export type PracticeItem = { id: string; skill: string; lesson: number; q: Question; due: boolean };

/** Days before a practised question is due again. */
export const PRACTICE_GAP_DAYS = 3;
const DAY = 86_400_000;

function lastAnswered(answers: PracticeAnswer[]) {
  const last = new Map<string, string>();
  for (const a of answers) if ((last.get(a.question) ?? "") < a.answered_at) last.set(a.question, a.answered_at);
  return last;
}

/** Every question from finished lessons, never-asked first, then the ones asked longest ago. Due means never asked, or last asked PRACTICE_GAP_DAYS or more ago. */
export function practiceQueue(lessons: Summary[], progress: Record<number, Progress>, answers: PracticeAnswer[], now = Date.now()): PracticeItem[] {
  const last = lastAnswered(answers), since = now - PRACTICE_GAP_DAYS * DAY;
  return lessons
    .filter((l) => progress[l.n]?.finished_at)
    .flatMap((l) => l.practice.map((q, i) => {
      const id = questionId(l.n, i), at = last.get(id);
      return { id, skill: l.skill, lesson: l.n, q, due: !at || Date.parse(at) <= since };
    }))
    .sort((a, b) => (last.get(a.id) ?? "").localeCompare(last.get(b.id) ?? ""));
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
  const last = lastAnswered(answers);
  const waits = practiceQueue(lessons, progress, answers, now).filter((i) => !i.due).map((i) => Date.parse(last.get(i.id)!) + PRACTICE_GAP_DAYS * DAY - now);
  return waits.length ? Math.max(1, Math.ceil(Math.min(...waits) / DAY)) : null;
}
