/**
 * @file algorithms.js
 * @description Pure, DOM-independent sorting algorithm generators.
 * Each generator mutates a shallow copy of the array and yields atomic visualization steps:
 * - { type: 'compare', indices: [i, j] }
 * - { type: 'swap', indices: [i, j], values: [vI, vJ] }
 * - { type: 'overwrite', index, value }
 * - { type: 'sorted', indices: [...] }
 */

export const ALGORITHMS = Object.freeze({
  bubble: Object.freeze({
    id: 'bubble',
    name: 'Bubble Sort',
    shortName: 'Bubble',
    timeAvg: 'O(n²)',
    space: 'O(1)',
    run: bubbleSort
  }),
  selection: Object.freeze({
    id: 'selection',
    name: 'Selection Sort',
    shortName: 'Selection',
    timeAvg: 'O(n²)',
    space: 'O(1)',
    run: selectionSort
  }),
  insertion: Object.freeze({
    id: 'insertion',
    name: 'Insertion Sort',
    shortName: 'Insertion',
    timeAvg: 'O(n²)',
    space: 'O(1)',
    run: insertionSort
  }),
  merge: Object.freeze({
    id: 'merge',
    name: 'Merge Sort',
    shortName: 'Merge',
    timeAvg: 'O(n log n)',
    space: 'O(n)',
    run: mergeSort
  }),
  quick: Object.freeze({
    id: 'quick',
    name: 'Quick Sort',
    shortName: 'Quick',
    timeAvg: 'O(n log n)',
    space: 'O(log n)',
    run: quickSort
  }),
  heap: Object.freeze({
    id: 'heap',
    name: 'Heap Sort',
    shortName: 'Heap',
    timeAvg: 'O(n log n)',
    space: 'O(1)',
    run: heapSort
  })
});

function* bubbleSort(input) {
  const arr = input.slice();
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - i - 1; j++) {
      yield { type: 'compare', indices: [j, j + 1] };
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swapped = true;
        yield { type: 'swap', indices: [j, j + 1], values: [arr[j], arr[j + 1]] };
      }
    }
    yield { type: 'sorted', indices: [n - i - 1] };
    if (!swapped) {
      const rest = [];
      for (let k = 0; k < n - i - 1; k++) rest.push(k);
      if (rest.length) yield { type: 'sorted', indices: rest };
      return;
    }
  }
  yield { type: 'sorted', indices: [0] };
}

function* selectionSort(input) {
  const arr = input.slice();
  const n = arr.length;
  for (let i = 0; i < n; i++) {
    let minIdx = i;
    for (let j = i + 1; j < n; j++) {
      yield { type: 'compare', indices: [minIdx, j] };
      if (arr[j] < arr[minIdx]) minIdx = j;
    }
    if (minIdx !== i) {
      [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
      yield { type: 'swap', indices: [i, minIdx], values: [arr[i], arr[minIdx]] };
    }
    yield { type: 'sorted', indices: [i] };
  }
}

function* insertionSort(input) {
  const arr = input.slice();
  const n = arr.length;
  yield { type: 'sorted', indices: [0] };
  for (let i = 1; i < n; i++) {
    const key = arr[i];
    let j = i - 1;
    while (j >= 0) {
      yield { type: 'compare', indices: [j, j + 1] };
      if (arr[j] > key) {
        arr[j + 1] = arr[j];
        yield { type: 'overwrite', index: j + 1, value: arr[j + 1] };
        j--;
      } else {
        break;
      }
    }
    arr[j + 1] = key;
    yield { type: 'overwrite', index: j + 1, value: key };
    const prefix = [];
    for (let k = 0; k <= i; k++) prefix.push(k);
    yield { type: 'sorted', indices: prefix };
  }
}

function* mergeSort(input) {
  const arr = input.slice();
  function* sortRange(lo, hi) {
    if (lo >= hi) return;
    const mid = Math.floor((lo + hi) / 2);
    yield* sortRange(lo, mid);
    yield* sortRange(mid + 1, hi);

    const temp = [];
    let i = lo;
    let j = mid + 1;
    while (i <= mid && j <= hi) {
      yield { type: 'compare', indices: [i, j] };
      if (arr[i] <= arr[j]) {
        temp.push(arr[i++]);
      } else {
        temp.push(arr[j++]);
      }
    }
    while (i <= mid) temp.push(arr[i++]);
    while (j <= hi) temp.push(arr[j++]);

    for (let k = 0; k < temp.length; k++) {
      arr[lo + k] = temp[k];
      yield { type: 'overwrite', index: lo + k, value: temp[k] };
    }
  }

  yield* sortRange(0, arr.length - 1);
  yield { type: 'sorted', indices: arr.map((_, idx) => idx) };
}

function* quickSort(input) {
  const arr = input.slice();
  function* partition(lo, hi) {
    const pivot = arr[hi];
    let i = lo;
    for (let j = lo; j < hi; j++) {
      yield { type: 'compare', indices: [j, hi] };
      if (arr[j] < pivot) {
        if (i !== j) {
          [arr[i], arr[j]] = [arr[j], arr[i]];
          yield { type: 'swap', indices: [i, j], values: [arr[i], arr[j]] };
        }
        i++;
      }
    }
    if (i !== hi) {
      [arr[i], arr[hi]] = [arr[hi], arr[i]];
      yield { type: 'swap', indices: [i, hi], values: [arr[i], arr[hi]] };
    }
    yield { type: 'sorted', indices: [i] };
    return i;
  }

  function* sortRange(lo, hi) {
    if (lo > hi) return;
    if (lo === hi) {
      yield { type: 'sorted', indices: [lo] };
      return;
    }
    const p = yield* partition(lo, hi);
    yield* sortRange(lo, p - 1);
    yield* sortRange(p + 1, hi);
  }

  yield* sortRange(0, arr.length - 1);
  yield { type: 'sorted', indices: arr.map((_, idx) => idx) };
}

function* heapSort(input) {
  const arr = input.slice();
  const n = arr.length;

  function* heapify(size, root) {
    let largest = root;
    const left = 2 * root + 1;
    const right = 2 * root + 2;

    if (left < size) {
      yield { type: 'compare', indices: [left, largest] };
      if (arr[left] > arr[largest]) largest = left;
    }
    if (right < size) {
      yield { type: 'compare', indices: [right, largest] };
      if (arr[right] > arr[largest]) largest = right;
    }
    if (largest !== root) {
      [arr[root], arr[largest]] = [arr[largest], arr[root]];
      yield { type: 'swap', indices: [root, largest], values: [arr[root], arr[largest]] };
      yield* heapify(size, largest);
    }
  }

  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    yield* heapify(n, i);
  }
  for (let i = n - 1; i > 0; i--) {
    [arr[0], arr[i]] = [arr[i], arr[0]];
    yield { type: 'swap', indices: [0, i], values: [arr[0], arr[i]] };
    yield { type: 'sorted', indices: [i] };
    yield* heapify(i, 0);
  }
  yield { type: 'sorted', indices: [0] };
}
