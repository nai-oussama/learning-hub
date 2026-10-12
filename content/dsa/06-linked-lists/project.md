---
title: A Text Editor Buffer
difficulty: Intermediate
time: 6–8 hours
summary: Build the core of a text editor with a cursor, insert, delete, undo and redo, using a doubly linked list of characters (or lines) so every edit at the cursor is O(1), then compare it with an array-based buffer.
---

Text editors must insert and delete at the cursor instantly, even in huge files. A naive string or array makes every keystroke $O(n)$. A doubly linked list makes edits at the cursor $O(1)$.

## What you'll build

An `Editor` with a cursor that sits **between** characters:

| Command | Effect |
|---|---|
| `type(text)` | Insert text at the cursor; the cursor moves after it |
| `backspace(k)` | Delete up to `k` characters left of the cursor |
| `left(k)` / `right(k)` | Move the cursor up to `k` characters |
| `undo()` / `redo()` | Undo or redo the last edit |
| `text()` | Return the whole document |
| `around()` | Return up to 10 characters on each side of the cursor, like `hello wor|ld` |

## Design

- A doubly linked list of characters with **sentinel** head and tail nodes.
- The cursor is a pointer to the node just **left** of it (the head sentinel when it's at the start).
- Every edit pushes an **inverse operation** onto an undo stack ("delete these 3 characters here" undoes "typed 3 characters here"). Undo pops from it and pushes onto a redo stack. Any new edit clears the redo stack.

## Requirements

- [ ] `type`, `backspace`, `left` and `right` cost $O(k)$ for `k` characters, independent of document size
- [ ] Undo and redo work for any sequence of edits, including after cursor moves
- [ ] An interactive mode reading commands from standard input, such as `type hello`, `left 2`, `back 1`, `undo`, `show`
- [ ] Tests covering edits at the start, middle and end; backspace past the beginning; undo of everything; redo after undo; and a new edit clearing redo
- [ ] A benchmark: 100,000 keystrokes typed in the **middle** of a 1,000,000-character document, against a version that uses your language's string or dynamic array
- [ ] A README explaining the design, with the benchmark results

## Quality checklist

- [ ] No `null` checks scattered through the code, thanks to the sentinels
- [ ] In C/C++, deleted nodes are freed, and the whole buffer is freed at the end
- [ ] Each command is a small function with its complexity in a comment

## Stretch goals

- [ ] Group consecutive typed characters into one undo step, like real editors
- [ ] Store **lines** as nodes, each holding a dynamic array of characters, and add `up` and `down`
- [ ] Read about **gap buffers** and **ropes**, the structures real editors use, and write a paragraph comparing them with yours
