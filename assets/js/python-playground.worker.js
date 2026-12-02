import { loadPyodide } from "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/pyodide.mjs";

const pyodideReady = loadPyodide();

self.addEventListener("message", async (event) => {
  const { id, source } = event.data;

  try {
    const pyodide = await pyodideReady;
    self.postMessage({ id, type: "started" });
    pyodide.globals.set("playground_source", source);

    const result = await pyodide.runPythonAsync(`
import contextlib
import io
import traceback

_playground_output = io.StringIO()
try:
    with contextlib.redirect_stdout(_playground_output), contextlib.redirect_stderr(_playground_output):
        exec(compile(playground_source, "<playground>", "exec"), {})
except Exception:
    traceback.print_exc(file=_playground_output)
_playground_output.getvalue()
`);

    self.postMessage({ id, type: "result", output: result });
  } catch (error) {
    self.postMessage({ id, type: "error", error: error.message || String(error) });
  }
});
