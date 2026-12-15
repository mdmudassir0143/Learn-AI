import type { CodeExercise } from "./types";

export type RunResult = { ok: boolean; output: string; message: string };
export type RunStatus = "loading" | "running";
const LIMIT = 10_000;
let worker: Worker | null = null;

export function stopPython() {
  worker?.terminate();
  worker = null;
}

/** Throws when Python could not be downloaded. */
export function runPython(exercise: CodeExercise, code: string, onStatus: (s: RunStatus) => void): Promise<RunResult> {
  worker ??= new Worker("/py-worker.js", { type: "module" });
  const w = worker;
  return new Promise((resolve, reject) => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const fail = () => { clearTimeout(timer); if (worker === w) stopPython(); reject(new Error("Python did not load")); };
    w.onerror = fail;
    w.onmessage = ({ data }) => {
      if (data.type === "failed") return fail();
      if (data.type === "done") { clearTimeout(timer); return resolve(data.result); }
      onStatus(data.type);
      if (data.type === "running") timer = setTimeout(() => {
        if (worker === w) stopPython();
        resolve({ ok: false, output: "", message: "Stopped after 10 seconds. Check that your loop has a way to end." });
      }, LIMIT);
    };
    const { file, mode, files, runs, broken, packages } = exercise;
    w.postMessage({ file, mode, files: files ?? {}, runs, broken, packages: packages ?? [], code });
  });
}
