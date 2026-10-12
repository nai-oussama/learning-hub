---
title: The Recursion Toolkit
difficulty: Intermediate
time: 5–7 hours
summary: Build three recursive tools in your language (a disk-usage scanner for folder trees, a Tower of Hanoi solver, and an ASCII fractal generator), then convert one of them to an explicit stack and compare.
---

Recursion shines whenever data contains smaller copies of itself. Folders contain folders, puzzles reduce to smaller puzzles, and fractals are made of smaller fractals. You'll build one of each.

## What you'll build

1. **`du` clone:** given a folder, print its total size and the size of each subfolder, indented as a tree, largest first.
2. **Tower of Hanoi:** print the moves to shift `n` disks from peg A to peg C, and prove the move count is $2^n - 1$.
3. **Sierpinski triangle:** print an ASCII fractal of depth `d`.

## The Hanoi idea

To move `n` disks from A to C: move the top `n - 1` disks from A to B (using C as spare), move the biggest disk from A to C, then move the `n - 1` disks from B to C (using A as spare). The base case is moving zero disks.

```python
def hanoi(n, src="A", dst="C", spare="B", moves=None):
    if moves is None:
        moves = []
    if n == 0:
        return moves
    hanoi(n - 1, src, spare, dst, moves)
    moves.append((src, dst))
    hanoi(n - 1, spare, dst, src, moves)
    return moves

print(len(hanoi(10)))   # 1023 = 2^10 - 1
```

## Listing a folder in each language

| Language | Listing entries | Is it a folder? | File size |
|---|---|---|---|
| Python | `os.scandir(path)` | `entry.is_dir()` | `entry.stat().st_size` |
| C | `opendir` / `readdir` (POSIX) | `stat` + `S_ISDIR` | `st.st_size` |
| C++ | `std::filesystem::directory_iterator` | `entry.is_directory()` | `entry.file_size()` |
| Java | `Files.list(path)` | `Files.isDirectory(p)` | `Files.size(p)` |
| JavaScript | `fs.readdirSync(dir, { withFileTypes: true })` | `d.isDirectory()` | `fs.statSync(p).size` |

## Requirements

- [ ] `du`: recursively totals sizes, prints a tree with indentation by depth, sorts children by size, and formats sizes as KB/MB/GB
- [ ] `du`: skips symbolic links (or handles them so cycles can't cause infinite recursion)
- [ ] Hanoi: prints moves for `n` disks and checks that the count equals $2^n - 1$ for `n` from 1 to 20
- [ ] Sierpinski: prints a triangle of depth `d` (a depth-`d` triangle is three depth-`(d-1)` triangles)
- [ ] One tool rewritten with an **explicit stack** instead of recursion, with a note comparing the two versions
- [ ] A README with example output from each tool

## Quality checklist

- [ ] Every recursive function has a clearly commented base case
- [ ] No global mutable state, except where your language makes it the clearest option (explain why)
- [ ] The `du` tool handles permission errors gracefully instead of crashing

## Stretch goals

- [ ] Add `--depth N` to `du` to limit how deep the printed tree goes, while still counting everything
- [ ] Solve Hanoi **iteratively** and check it produces the same moves
- [ ] Draw the fractal as an SVG or PNG instead of ASCII
