const playground = document.querySelector("[data-python-playground]");

if (playground) {
  function applySnippetStyle() {
    const probe = document.createElement("div");
    probe.className = "language-python highlighter-rouge";
    probe.style.cssText = "position:fixed;left:-10000px;top:0;visibility:hidden";

    const highlight = document.createElement("div");
    highlight.className = "highlight";
    const pre = document.createElement("pre");
    pre.className = "highlight";
    const code = document.createElement("code");
    const samples = [
      ["keyword", "k"],
      ["operator", "o"],
      ["string", "s2"],
      ["number", "mi"],
      ["comment", "c1"],
      ["function", "nf"],
      ["builtin", "nb"],
      ["variable", "n"]
    ];

    for (const [name, rougeClass] of samples) {
      const token = document.createElement("span");
      token.className = rougeClass;
      token.textContent = name;
      code.append(token, document.createTextNode(" "));
    }

    pre.append(code);
    highlight.append(pre);
    probe.append(highlight);
    document.body.append(probe);

    const codeStyle = getComputedStyle(code);
    const preStyle = getComputedStyle(pre);
    const highlightStyle = getComputedStyle(highlight);
    const preBackground = preStyle.backgroundColor;
    const background = preBackground === "rgba(0, 0, 0, 0)"
      ? highlightStyle.backgroundColor
      : preBackground;
    playground.style.setProperty("--playground-code-color", codeStyle.color);
    playground.style.setProperty("--playground-code-background", background);
    playground.style.setProperty("--playground-code-font", preStyle.fontFamily);
    playground.style.setProperty("--playground-code-size", preStyle.fontSize);
    playground.style.setProperty("--playground-code-line-height", preStyle.lineHeight);
    playground.style.setProperty("--playground-code-padding-top", preStyle.paddingTop);
    playground.style.setProperty("--playground-code-padding-bottom", preStyle.paddingBottom);

    const reference = [...document.querySelectorAll(".highlighter-rouge")]
      .find((element) => !playground.contains(element));
    const referenceGutter = reference?.querySelector(".gutter, .rouge-gutter");
    const referenceLine = reference?.querySelector(".lineno") || referenceGutter;
    if (referenceLine) {
      const lineStyle = getComputedStyle(referenceLine);
      playground.style.setProperty("--playground-line-color", lineStyle.color);
      playground.style.setProperty("--playground-line-font", lineStyle.fontFamily);
      playground.style.setProperty("--playground-line-size", lineStyle.fontSize);
      playground.style.setProperty("--playground-line-padding-left", lineStyle.paddingLeft);
      playground.style.setProperty("--playground-line-padding-right", lineStyle.paddingRight);
    }
    if (referenceGutter) {
      playground.style.setProperty(
        "--playground-gutter-background",
        getComputedStyle(referenceGutter).backgroundColor
      );
      playground.style.setProperty(
        "--playground-gutter-width",
        `${referenceGutter.getBoundingClientRect().width}px`
      );
    }

    for (const [name, rougeClass] of samples) {
      const token = code.querySelector(`.${rougeClass}`);
      const tokenStyle = getComputedStyle(token);
      playground.style.setProperty(`--playground-${name}-color`, tokenStyle.color);
      playground.style.setProperty(`--playground-${name}-weight`, tokenStyle.fontWeight);
      playground.style.setProperty(`--playground-${name}-style`, tokenStyle.fontStyle);
    }

    probe.remove();
  }

  applySnippetStyle();
  const themeObserver = new MutationObserver(applySnippetStyle);
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class", "data-mode"]
  });
  if (document.body) {
    themeObserver.observe(document.body, {
      attributes: true,
      attributeFilter: ["class", "data-mode"]
    });
  }

  const renderedBlock = playground.querySelector(".highlighter-rouge");
  const renderedCode = renderedBlock?.querySelector("code");
  const highlightContainer = renderedBlock?.querySelector(".highlight");
  const sourceCode = renderedCode?.cloneNode(true);
  sourceCode?.querySelectorAll(".lineno, .gutter, .rouge-gutter").forEach((lineNumber) => lineNumber.remove());
  const initialCode = sourceCode?.textContent.replace(/\n$/, "") || "";
  const editor = document.createElement("textarea");
  editor.id = "hello-python-code";
  editor.className = "python-playground__editor";
  editor.setAttribute("data-python-editor", "");
  editor.setAttribute("spellcheck", "false");
  editor.setAttribute("autocomplete", "off");
  editor.setAttribute("autocapitalize", "off");
  editor.value = initialCode;
  const lineNumberBlock = document.createElement("pre");
  lineNumberBlock.className = "lineno";
  const rougeTable = document.createElement("table");
  rougeTable.className = "rouge-table";
  const tableBody = document.createElement("tbody");
  const tableRow = document.createElement("tr");
  const gutterCell = document.createElement("td");
  gutterCell.className = "rouge-gutter gl";
  const codeCell = document.createElement("td");
  codeCell.className = "rouge-code";
  const editablePre = document.createElement("pre");
  editablePre.append(editor);
  codeCell.append(editablePre);
  tableRow.append(gutterCell, codeCell);
  tableBody.append(tableRow);
  rougeTable.append(tableBody);
  const codeWrapper = document.createElement("code");
  codeWrapper.append(rougeTable);
  gutterCell.append(lineNumberBlock);
  if (highlightContainer) {
    highlightContainer.replaceChildren(codeWrapper);
  }

  const runButton = playground.querySelector("[data-python-run]");
  const resetButton = playground.querySelector("[data-python-reset]");
  const status = playground.querySelector("[data-python-status]");
  const output = playground.querySelector("[data-python-output]");
  const copyButton = renderedBlock?.querySelector(".code-header button, button.copy-code");
  const codeEditor = window.CodeMirror
    ? window.CodeMirror.fromTextArea(editor, {
        mode: "python",
        theme: "chirpy-code",
        lineNumbers: false,
        indentUnit: 4,
        tabSize: 4,
        lineWrapping: false
      })
    : null;

  function syncLineNumbers() {
    const source = codeEditor ? codeEditor.getValue() : editor.value;
    const count = source.split("\n").length;
    lineNumberBlock.textContent = Array.from({ length: count }, (_, index) => index + 1).join("\n") + "\n";
  }

  syncLineNumbers();
  if (codeEditor) {
    codeEditor.on("change", syncLineNumbers);
  } else {
    editor.addEventListener("input", syncLineNumbers);
  }

  let worker = null;
  let runId = 0;
  let pendingRunId = null;
  let loadTimer = null;
  let executionTimer = null;

  function setBusy(busy) {
    runButton.disabled = busy;
    resetButton.disabled = busy;
  }

  function stopWorker() {
    if (loadTimer) clearTimeout(loadTimer);
    if (executionTimer) clearTimeout(executionTimer);
    loadTimer = null;
    executionTimer = null;
    if (worker) worker.terminate();
    worker = null;
    pendingRunId = null;
    setBusy(false);
  }

  function showWorkerError(message) {
    stopWorker();
    status.textContent = "Python could not start. Check your connection and try again.";
    output.textContent = message;
  }

  function getWorker() {
    if (!worker) {
      worker = new Worker(new URL("./python-playground.worker.js", import.meta.url), {
        type: "module"
      });

      worker.addEventListener("message", (event) => {
        const message = event.data;
        if (message.id !== pendingRunId) return;

        if (message.type === "started") {
          if (loadTimer) clearTimeout(loadTimer);
          loadTimer = null;
          executionTimer = setTimeout(() => {
            stopWorker();
            status.textContent = "That run took too long, so I stopped it. Try a shorter program.";
            output.textContent = "Execution stopped after 10 seconds.";
          }, 10000);
          status.textContent = "Running…";
          return;
        }

        if (message.type === "result") {
          if (loadTimer) clearTimeout(loadTimer);
          if (executionTimer) clearTimeout(executionTimer);
          loadTimer = null;
          executionTimer = null;
          pendingRunId = null;
          setBusy(false);
          status.textContent = "";
          output.textContent = message.output || "Program finished with no output.";
        }

        if (message.type === "error") {
          showWorkerError(message.error);
        }
      });

      worker.addEventListener("error", (event) => {
        showWorkerError(event.message || "The Python worker encountered an error.");
      });
    }

    return worker;
  }

  runButton.addEventListener("click", () => {
    setBusy(true);
    output.textContent = "";
    status.textContent = "Loading Python…";
    pendingRunId = ++runId;

    loadTimer = setTimeout(() => {
      showWorkerError("Python took too long to load. Check your connection and try again.");
    }, 60000);

    try {
      getWorker().postMessage({
        id: pendingRunId,
        source: codeEditor ? codeEditor.getValue() : editor.value
      });
    } catch (error) {
      showWorkerError(error.message);
    }
  });

  resetButton.addEventListener("click", () => {
    if (codeEditor) {
      codeEditor.setValue(initialCode);
      codeEditor.refresh();
    } else {
      editor.value = initialCode;
    }
    output.textContent = "";
    status.textContent = "";
  });

  copyButton?.addEventListener("click", async (event) => {
    event.preventDefault();
    event.stopImmediatePropagation();
    const source = codeEditor ? codeEditor.getValue() : editor.value;
    try {
      await navigator.clipboard.writeText(source);
      status.textContent = "Code copied.";
    } catch {
      status.textContent = "Could not copy the code.";
    }
  });
}
