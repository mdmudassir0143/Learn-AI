// Runs Python away from the page, so a long or endless program cannot freeze it.
const BASE = "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/";
let ready;

async function start() {
  const { loadPyodide } = await import(BASE + "pyodide.mjs");
  const py = await loadPyodide({ indexURL: BASE });
  const response = await fetch("/runner.py");
  if (!response.ok) throw new Error("runner.py did not load");
  py.runPython(await response.text());
  return py;
}

onmessage = async ({ data }) => {
  let py;
  try {
    postMessage({ type: "loading" });
    ready ??= start();
    py = await ready;
    if (data.mode === "pytest") await py.loadPackage("pytest");
  } catch {
    postMessage({ type: "failed" });
    return;
  }
  postMessage({ type: "running" });
  try {
    const run = py.globals.get("run_exercise");
    postMessage({ type: "done", result: JSON.parse(run(JSON.stringify(data))) });
    run.destroy();
  } catch (error) {
    postMessage({ type: "done", result: { ok: false, output: String(error), message: "Python stopped unexpectedly. Press Run to try again." } });
  }
};
