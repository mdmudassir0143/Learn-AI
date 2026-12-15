import { readFileSync } from "node:fs";
import { loadPyodide, type PyodideAPI } from "pyodide";
import type { CodeExercise } from "@/lib/types";

let py: Promise<PyodideAPI> | undefined;
export const python = () => (py ??= (async () => {
  const p = await loadPyodide();
  await p.loadPackage(["pytest", "fastapi", "httpx", "sqlalchemy", "bcrypt"], { messageCallback: () => {} });
  p.runPython(readFileSync("public/runner.py", "utf8"));
  p.globals.get("use_packages")(JSON.stringify(["fastapi"]));
  return p;
})());

export async function exercise(e: Partial<CodeExercise>, code: string): Promise<{ ok: boolean; output: string; message: string }> {
  const p = await python();
  return JSON.parse(p.globals.get("run_exercise")(JSON.stringify({ file: "main.py", mode: "script", ...e, code })));
}
export async function script(files: Record<string, string>, name: string, inputs: string[] = []) {
  const p = await python();
  p.globals.set("_a", JSON.stringify([files, name, inputs]));
  return JSON.parse(p.runPython("_s, _o, _e = run_script(*json.loads(_a))\njson.dumps([_o, _e])")) as [string, string | null];
}
export async function pytest(files: Record<string, string>, name: string) {
  const p = await python();
  p.globals.set("_a", JSON.stringify([files, name]));
  return JSON.parse(p.runPython("json.dumps(run_pytest(*json.loads(_a)))")) as [number, string];
}
