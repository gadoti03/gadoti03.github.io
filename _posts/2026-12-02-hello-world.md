---
title: "Hello, World!"
date: 2026-10-01 12:00:00 +0100
categories: [General]
tags: [python]
image:
  path: /assets/img/posts/hello-world/hello-world.jpg
  alt: hello-world.jpg
---

After tweaking this site for a while, it's time to put something on it. Hi, I'm Gabriele: a Computer Engineering MSc student at the University of Bologna, currently studying at TUM.

I'm curious about AI, cloud computing, and software engineering-and especially about how things work under the hood. I'd like to use this space to share projects, ideas I'm learning about, and the occasional lesson from making something that didn't work the first time.

## First, let's make the browser say hello

This little Python playground runs right here in your browser. Change the name, press **Run Python**, and see what happens.

<link rel="stylesheet" href="{{ '/assets/css/python-playground.css' | relative_url }}">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/codemirror.min.css">
<script src="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/codemirror.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/mode/python/python.min.js"></script>

<div class="python-playground" data-python-playground markdown="1">

```python
name = "World"
print(f"Hello, {name}!")
```
  <div class="python-playground__controls">
    <button type="button" class="btn btn-primary python-playground__run" data-python-run>Run</button>
    <button type="button" class="btn btn-outline-primary python-playground__reset" data-python-reset>Reset</button>
    <span class="python-playground__status" data-python-status aria-live="polite"></span>
  </div>
  <div class="python-playground__output-label">Output</div>
  <pre class="python-playground__output" data-python-output aria-live="polite">No output yet.</pre>
</div>

<script type="module" src="{{ '/assets/js/python-playground.js' | relative_url }}"></script>

That's the whole first experiment. No account, no setup, and no semicolons to argue about.

More soon: projects, experiences, and notes from figuring things out as I go. Thanks for stopping by!
