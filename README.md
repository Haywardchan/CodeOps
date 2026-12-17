# CodeOps — Interactive LeetCode DSA Visualizer & Python Livecoding

Live Demo: https://code-ops-weld.vercel.app

CodeOps is a responsive, browser-native interactive learning platform for mastering all **18 core LeetCode Data Structures & Algorithm categories** and **75 flagship problems** using real Python 3.12 execution via Pyodide WebAssembly.

## Features

- **18-Category DSA Prerequisite Roadmap & 75 Flagship Problems**: Filterable by pattern, difficulty, and mastery status with persistent `localStorage` progress.
- **Real-Time `sys.settrace` Data Structure Visualizer**: Step-by-step playback (`0.5x–4x`, scrubber, call stack, variable watch) rendering 1D arrays & bars, 2D grids/DP matrices, cycle-aware SVG linked lists, SVG binary trees, graphs & Union-Find forests, heaps, stacks/deques, hashmaps/sets, and 16-bit binary registers.
- **3 Learning Modes per Problem**:
  1. **Watch Walkthrough**: Synchronized canonical Python code with live active-line highlighting.
  2. **Teach & Code (Step-by-Step)**: Breaks each solution into logical building blocks, explains the intuition, asks you to code each block, provides 2-tier hints (`Hint` / `Skeleton` / `Reveal`), and validates via live Python step-splicing.
  3. **Livecoding Arena**: Countdown interview timer, UMPIRE checklist, 1-click pattern template hint insertion, multi-case test runner, **Visualize My Code** debugger, and Big-O complexity quiz.
- **26 Python Pattern Templates & Memory Drills**: Annotated reference library with interactive fill-in-the-blank recall drills validated in live Python.
- **Custom Python Visual Sandbox**: Paste any LeetCode Python snippet or load one of 6 presets to trace live execution.

## Local Development

```bash
npm install
npm run dev
```

## Verification & Build

```bash
npm test
npm run build
```
