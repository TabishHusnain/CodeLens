export const DEFAULT_GRAPH_STATE = {
  startNode: 'A',
  targetNode: 'F',
  nodes: [
    { id: 'A', label: 'A', x: 100, y: 200 },
    { id: 'B', label: 'B', x: 255, y: 90 },
    { id: 'C', label: 'C', x: 255, y: 310 },
    { id: 'D', label: 'D', x: 435, y: 95 },
    { id: 'E', label: 'E', x: 435, y: 305 },
    { id: 'F', label: 'F', x: 590, y: 200 },
  ],
  edges: [
    { id: 'e1', from: 'A', to: 'B', weight: 4 },
    { id: 'e2', from: 'A', to: 'C', weight: 2 },
    { id: 'e3', from: 'B', to: 'C', weight: 1 },
    { id: 'e4', from: 'B', to: 'D', weight: 5 },
    { id: 'e5', from: 'C', to: 'E', weight: 8 },
    { id: 'e6', from: 'C', to: 'D', weight: 10 },
    { id: 'e7', from: 'D', to: 'E', weight: 2 },
    { id: 'e8', from: 'D', to: 'F', weight: 6 },
    { id: 'e9', from: 'E', to: 'F', weight: 3 },
  ],
};

export const PRESETS = [
  {
    id: 'quicksort',
    mode: 'sorting',
    algorithm: 'quicksort',
    title: 'QuickSort (Lomuto Partition)',
    description: 'Recursive divide-and-conquer sorting with live pivot, pointer badges, and call stack frames.',
    state: {
      array: [64, 25, 88, 12, 47, 19, 73, 35, 52, 10],
    },
    code: `// QuickSort — Edit array or algorithm and click Run & Trace
const arr = __INPUT_ARRAY__;

function swap(a, i, j) {
  const temp = a[i];
  a[i] = a[j];
  a[j] = temp;
}

function partition(a, low, high) {
  const pivot = a[high];
  let i = low - 1;
  for (let j = low; j < high; j++) {
    if (a[j] <= pivot) {
      i++;
      if (i !== j) swap(a, i, j);
    }
  }
  swap(a, i + 1, high);
  return i + 1;
}

function quickSort(a, low, high) {
  if (low < high) {
    const p = partition(a, low, high);
    quickSort(a, low, p - 1);
    quickSort(a, p + 1, high);
  }
}

quickSort(arr, 0, arr.length - 1);`,
  },
  {
    id: 'mergesort',
    mode: 'sorting',
    algorithm: 'mergesort',
    title: 'Merge Sort',
    description: 'Stable O(n log n) recursive merge sort showing auxiliary subarray allocations and in-place writes.',
    state: {
      array: [54, 26, 93, 17, 77, 31, 44, 55, 20],
    },
    code: `// Merge Sort — Watch recursive splits & auxiliary heap arrays
const arr = __INPUT_ARRAY__;

function merge(a, left, mid, right) {
  const L = a.slice(left, mid + 1);
  const R = a.slice(mid + 1, right + 1);
  let i = 0;
  let j = 0;
  let k = left;

  while (i < L.length && j < R.length) {
    if (L[i] <= R[j]) {
      a[k] = L[i];
      i++;
    } else {
      a[k] = R[j];
      j++;
    }
    k++;
  }
  while (i < L.length) {
    a[k] = L[i];
    i++;
    k++;
  }
  while (j < R.length) {
    a[k] = R[j];
    j++;
    k++;
  }
}

function mergeSort(a, left, right) {
  if (left >= right) return;
  const mid = Math.floor((left + right) / 2);
  mergeSort(a, left, mid);
  mergeSort(a, mid + 1, right);
  merge(a, left, mid, right);
}

mergeSort(arr, 0, arr.length - 1);`,
  },
  {
    id: 'bubblesort',
    mode: 'sorting',
    algorithm: 'bubblesort',
    title: 'Bubble Sort (Optimized)',
    description: 'Adjacent comparison & bubbling with early-exit flag when a pass makes zero swaps.',
    state: {
      array: [42, 18, 76, 33, 9, 61, 27, 50],
    },
    code: `// Optimized Bubble Sort
const arr = __INPUT_ARRAY__;

function bubbleSort(a) {
  const n = a.length;
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - i - 1; j++) {
      if (a[j] > a[j + 1]) {
        const tmp = a[j];
        a[j] = a[j + 1];
        a[j + 1] = tmp;
        swapped = true;
      }
    }
    if (!swapped) break;
  }
}

bubbleSort(arr);`,
  },
  {
    id: 'binary-search',
    mode: 'sorting',
    algorithm: 'binary-search',
    title: 'Binary Search Probe',
    description: 'Logarithmic search with low, mid, and high pointer badges narrowing down the target.',
    state: {
      array: [7, 14, 21, 29, 36, 44, 53, 68, 79, 91],
      target: 53,
    },
    code: `// Binary Search on Sorted Array
const arr = __INPUT_ARRAY__;
const target = __TARGET_VALUE__;

function binarySearch(a, x) {
  let low = 0;
  let high = a.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (a[mid] === x) {
      return mid;
    }
    if (a[mid] < x) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  return -1;
}

const foundIndex = binarySearch(arr, target);
console.log("Found index:", foundIndex);`,
  },
  {
    id: 'dijkstra',
    mode: 'graph',
    algorithm: 'dijkstra',
    title: "Dijkstra's Shortest Path",
    description: 'Drag nodes, click edges to edit weights, pick Start/Target, and step through priority-queue relaxation.',
    state: DEFAULT_GRAPH_STATE,
    code: `// Dijkstra's Shortest Path (executes live on your graph!)
function dijkstra(graph, startId, targetId) {
  const dist = {};
  const prev = {};
  const visited = new Set();
  const pq = [{ id: startId, d: 0 }];

  for (const node of graph.nodes) {
    dist[node.id] = node.id === startId ? 0 : Infinity;
    prev[node.id] = null;
  }

  while (pq.length > 0) {
    pq.sort((a, b) => a.d - b.d);
    const current = pq.shift();
    const u = current.id;
    const d = current.d;

    if (visited.has(u)) continue;
    visited.add(u);
    if (u === targetId) break;

    for (const edge of graph.neighbors(u)) {
      if (visited.has(edge.to)) continue;
      const alt = d + edge.weight;
      if (alt < dist[edge.to]) {
        dist[edge.to] = alt;
        prev[edge.to] = u;
        pq.push({ id: edge.to, d: alt });
      }
    }
  }
  return { dist, prev };
}

const result = dijkstra(__GRAPH__, __START_NODE__, __TARGET_NODE__);`,
  },
  {
    id: 'bfs',
    mode: 'graph',
    algorithm: 'bfs',
    title: 'Breadth-First Search (BFS)',
    description: 'Level-order graph exploration using a FIFO queue to discover shortest unweighted paths.',
    state: DEFAULT_GRAPH_STATE,
    code: `// Breadth-First Search (BFS) on Interactive Graph
function bfs(graph, startId, targetId) {
  const queue = [startId];
  const visited = new Set([startId]);
  const prev = {};
  const dist = {};
  dist[startId] = 0;

  while (queue.length > 0) {
    const u = queue.shift();
    if (u === targetId) break;

    for (const edge of graph.neighbors(u)) {
      if (!visited.has(edge.to)) {
        visited.add(edge.to);
        prev[edge.to] = u;
        dist[edge.to] = (dist[u] || 0) + 1;
        queue.push(edge.to);
      }
    }
  }
  return { dist, prev, visited };
}

const result = bfs(__GRAPH__, __START_NODE__, __TARGET_NODE__);`,
  },
  {
    id: 'bst',
    mode: 'bst',
    algorithm: 'bst',
    title: 'Binary Search Tree (Insert & Search)',
    description: 'Watch recursive insertions build the BST and animated probes trace left/right comparisons.',
    state: {
      values: [50, 30, 70, 20, 40, 60, 80, 15, 35, 65],
      searchTarget: 35,
    },
    code: `// Binary Search Tree — Insert & Search Probe
class TreeNode {
  constructor(val) {
    this.val = val;
    this.left = null;
    this.right = null;
  }
}

function insert(root, val) {
  if (!root) return new TreeNode(val);
  if (val < root.val) {
    root.left = insert(root.left, val);
  } else if (val > root.val) {
    root.right = insert(root.right, val);
  }
  return root;
}

function search(root, target) {
  let curr = root;
  while (curr !== null) {
    if (target === curr.val) return curr;
    if (target < curr.val) {
      curr = curr.left;
    } else {
      curr = curr.right;
    }
  }
  return null;
}

const values = __BST_VALUES__;
let root = null;
for (const v of values) {
  root = insert(root, v);
}
const found = search(root, __BST_TARGET__);`,
  },
  {
    id: 'heap-first-fit',
    mode: 'memory',
    algorithm: 'first-fit',
    title: 'Heap Allocator (First-Fit & Coalescing)',
    description: 'Step through malloc() and free() calls on a 256-byte arena, observing fragmentation and coalescing.',
    state: {
      arenaSize: 256,
      strategy: 'first-fit',
    },
    code: `// Dynamic Heap Memory Arena (256 Bytes)
// Edit malloc / free calls and watch the heap blocks & fragmentation!
const arena = new HeapArena(256, "first-fit");

const bufA = arena.malloc("bufA", 48);
const bufB = arena.malloc("bufB", 64);
const bufC = arena.malloc("bufC", 32);
arena.free("bufB");           // Frees 64B hole in the middle
const bufD = arena.malloc("bufD", 28); // First-fit splits bufB's hole
const bufE = arena.malloc("bufE", 48); // Allocates after bufC
arena.free("bufA");
arena.free("bufD");           // Coalesces adjacent free blocks!
const big  = arena.malloc("big", 80);  // Fits into coalesced region`,
  },
  {
    id: 'heap-best-fit',
    mode: 'memory',
    algorithm: 'best-fit',
    title: 'Heap Allocator (Best-Fit Strategy)',
    description: 'Compare Best-Fit block selection to minimize wasted hole space across mixed allocations.',
    state: {
      arenaSize: 256,
      strategy: 'best-fit',
    },
    code: `// Best-Fit Heap Memory Arena (256 Bytes)
const arena = new HeapArena(256, "best-fit");

const header = arena.malloc("header", 32);
const cache  = arena.malloc("cache", 72);
const index  = arena.malloc("index", 24);
const frame  = arena.malloc("frame", 48);

arena.free("cache");          // 72B hole
arena.free("frame");          // 48B hole
const small = arena.malloc("small", 36); // Best-fit picks 48B hole, not 72B!
const large = arena.malloc("large", 64); // Uses 72B hole cleanly`,
  },
  {
    id: 'sandbox-fibonacci',
    mode: 'sandbox',
    algorithm: 'recursion',
    title: 'Recursion & Stack Frame Sandbox',
    description: 'Write any JavaScript code! Inspect call-stack depth, local variables, arrays, and heap object allocations.',
    state: {
      array: [],
    },
    code: `// Freeform JS Sandbox — Write any JavaScript!
// Watch the Call Stack, Variables, Console & Memory Heap update live.
function fib(n, memo) {
  if (n <= 1) return n;
  if (memo[n] !== undefined) return memo[n];
  const res = fib(n - 1, memo) + fib(n - 2, memo);
  memo[n] = res;
  return res;
}

const memo = [];
const answers = [];
for (let i = 0; i <= 6; i++) {
  const val = fib(i, memo);
  answers.push(val);
}
console.log("Fibonacci sequence:", answers);`,
  },
];
