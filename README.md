# CodeLens — Interactive Code, Algorithm & Memory Visualizer

CodeLens is a browser-based interactive execution sandbox where developers and students can write or edit real JavaScript and watch sorting algorithms, node graphs, binary search trees, call stacks, and heap memory allocations animate step-by-step in real time.

## Features
- **Live AST-Instrumented JS Execution Stepper**: Parses and instruments user JavaScript via `acorn` + `astring`, capturing line-by-line execution frames with Play, Pause, Step Forward, Step Backward, Timeline Scrubber, and `0.25x–8x` speed control.
- **HTML5 `<canvas>` Sorting & Search Visualizer**: 60fps interpolated bar transitions with read/compare/write highlights, floating index pointer badges (`i`, `j`, `low`, `high`, `mid`, `p`), and auxiliary subarray strips.
- **Interactive Drag-and-Drop Graph Editor**: Drag nodes smoothly, add/remove nodes & edges, edit edge weights inline, select Start/Target nodes, and run Dijkstra's Shortest Path or BFS live on your custom topology.
- **Binary Search Tree & Heap Memory Allocator**: Step through BST insert/search probes and a 256-byte `HeapArena` (`first-fit` / `best-fit` malloc, free, fragmentation metrics, and adjacent block coalescing).
- **Shareable URLs & PostgreSQL Scenario Persistence**: Share custom inputs via compressed `#state=` URLs or persistent short links (`/api/scenarios` backed by PostgreSQL with automatic local JSON fallback when Postgres is not configured).

## Quick Start

```bash
npm install
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:3001`

### Optional PostgreSQL Setup

```bash
docker compose up -d
cp .env.example .env
npm run dev
```
