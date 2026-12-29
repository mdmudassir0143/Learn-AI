export type Question = { ask: string; options: string[]; right: number; why: string };

/** Libraries an exercise can load into the browser's Python, beyond the standard library. */
export type Package = "fastapi" | "httpx" | "sqlalchemy" | "bcrypt";

/** What a code block must do when the content tests run it. */
export type CodeCheck = { prints?: string; inputs?: string[]; error?: string; files?: Record<string, string> };

export type Topic = {
  interactive?: { source:string; alternate:string; broken:string; target:string };
  short: string;
  head: string;
  concept: string[];
  why: string;
  whyCode: string;
  example: string;
  /** Line numbers (from 0) to highlight, and what happens there. */
  walk: [number[], string][];
  realTitle: string;
  real: string;
  realCode: string;
  realNote: string;
  uses: string[];
  slip: string;
  slipCode: string;
  slipSee: string;
  slipFix: string;
  q: Question;
  remember: string;
  link?: { name: string; url: string; time: string };
  /** Python blocks are run by tests/content.test.ts. Leave out for terminal commands. */
  checks?: { example?: CodeCheck; real?: CodeCheck; slip?: CodeCheck };
};

export type RunCheck = { say: string; test: string };
export type CodeExercise = {
  kind: "code";
  title: string;
  text: string;
  file: string;
  starter: string;
  answer: string;
  hints: string[];
  mode: "script" | "pytest";
  runLabel: string;
  /** Other files the code can use. */
  files?: Record<string, string>;
  /** Libraries to load first. fastapi also brings pydantic and a TestClient that works without threads. */
  packages?: Package[];
  /** Script mode: the code runs once per entry, with these inputs. */
  runs?: { inputs?: string[]; checks: RunCheck[] }[];
  /** Pytest mode: the learner's test must fail when a file is replaced by a broken one. */
  broken?: { files: Record<string, string>; say: string }[];
};
export type OrderExercise = {
  kind: "order";
  title: string;
  text: string;
  /** In the right order. */
  items: { code: string; does: string }[];
  /** The order first shown, as positions in items. */
  shown: number[];
  hints: string[];
};

export type Aside = { name: string; why: string; when?: string };
export type Lesson = {
  workshop?: { source:string; experiment:string; project:string; proof:string; reference:{name:string;why:string;code:string} };
  n: number;
  title: string;
  skill: string;
  topics: Topic[];
  restText: string;
  later: Aside[];
  skip: Aside[];
  exercise: CodeExercise | OrderExercise;
  build: { title: string; text: string; tasks: string[]; needsComputer: boolean; steps?: string; proof?: { label: string; help: string } };
  check: Question[];
  explain: string;
  practice: Question[];
};

export type Progress = {
  step: number;
  topic: number;
  answers: Record<string, number>;
  tasks: Record<string, boolean>;
  code: string | null;
  code_done: boolean;
  proof: string;
  explanation: string;
  note: string;
  answer_shown: boolean;
  finished_at: string | null;
};
export type PracticeAnswer = { question: string; correct: boolean; answered_at: string };
