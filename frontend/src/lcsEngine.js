const BATAS_INPUT_SIZE = 1000;
const BATAS_REKURSIF_TOTAL = 26;
const BATAS_LANGKAH = 50000000;
const INT_MIN = -2147483648;
const INT_MAX = 2147483647;

const circlesCache = new Map();
let manifestCache = null;

function withBase(relativePath) {
  const base = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${relativePath.replace(/^\/+/, '')}`;
}

function parseCircleId(name) {
  if (!name.startsWith('circle')) return -1;
  const raw = name.slice(6);
  if (!/^\+?\d+$/.test(raw)) return -1;
  const id = Number(raw);
  if (!Number.isSafeInteger(id) || id < 0 || id > INT_MAX) return -1;
  return id;
}

function parseIntToken(token) {
  if (!/^[+-]?\d+$/.test(token)) return null;
  const value = Number(token);
  if (!Number.isSafeInteger(value) || value < INT_MIN || value > INT_MAX) return null;
  return value;
}

function sortUniqueNumeric(values) {
  if (values.length === 0) return [];
  const sorted = values.slice().sort((a, b) => a - b);
  const result = [sorted[0]];
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i] !== sorted[i - 1]) result.push(sorted[i]);
  }
  return result;
}

export function parseCirclesText(text) {
  const lines = text.split(/\r?\n/);
  const accountsSet = new Set();
  const memberCircles = new Map();

  for (const line of lines) {
    const tokens = line.trim().split(/\s+/);
    if (!tokens[0]) continue;
    const circleId = parseCircleId(tokens[0]);
    if (circleId < 0) continue;

    for (let i = 1; i < tokens.length; i++) {
      const accountId = parseIntToken(tokens[i]);
      if (accountId === null) break;
      accountsSet.add(accountId);
      let list = memberCircles.get(accountId);
      if (!list) {
        list = [];
        memberCircles.set(accountId, list);
      }
      list.push(circleId);
    }
  }

  return {
    accounts: sortUniqueNumeric(Array.from(accountsSet)),
    memberCircles,
  };
}

export function lcsIteratif(seq1, seq2) {
  const m = seq1.length;
  const n = seq2.length;
  if (m <= 0 || n <= 0) return 0;

  let prev = new Int32Array(n + 1);
  let curr = new Int32Array(n + 1);

  for (let i = 1; i <= m; i++) {
    curr[0] = 0;
    const valA = seq1[i - 1];
    for (let j = 1; j <= n; j++) {
      if (valA === seq2[j - 1]) {
        curr[j] = prev[j - 1] + 1;
      } else if (prev[j] > curr[j - 1]) {
        curr[j] = prev[j];
      } else {
        curr[j] = curr[j - 1];
      }
    }
    const tmp = prev;
    prev = curr;
    curr = tmp;
  }

  return prev[n];
}

export function lcsRekursif(seq1, m, seq2, n, state, limit = BATAS_LANGKAH) {
  if (state.steps >= limit) return -1;
  state.steps++;

  if (m <= 0 || n <= 0) return 0;
  if (seq1[m - 1] === seq2[n - 1]) {
    const rest = lcsRekursif(seq1, m - 1, seq2, n - 1, state, limit);
    if (rest < 0) return -1;
    return 1 + rest;
  }

  const up = lcsRekursif(seq1, m - 1, seq2, n, state, limit);
  if (up < 0) return -1;
  const left = lcsRekursif(seq1, m, seq2, n - 1, state, limit);
  if (left < 0) return -1;
  return up > left ? up : left;
}

function nowMs() {
  return typeof performance !== 'undefined' && typeof performance.now === 'function'
    ? performance.now()
    : Date.now();
}

export function ujiLCS(seqA, seqB, algorithm, threshold) {
  const result = {
    lcsLength: 0,
    lengthA: seqA.length,
    lengthB: seqB.length,
    dice: 0,
    jaccard: 0,
    meetsThreshold: false,
    executionTimeMs: 0,
    failed: false,
    skipped: false,
    steps: 0,
  };

  const start = nowMs();
  if (algorithm === 'recursive') {
    const state = { steps: 0 };
    result.lcsLength = lcsRekursif(seqA, seqA.length, seqB, seqB.length, state, BATAS_LANGKAH);
    result.steps = state.steps;
    if (result.lcsLength < 0) {
      result.skipped = true;
    }
  } else if (algorithm === 'iterative') {
    result.lcsLength = lcsIteratif(seqA, seqB);
    if (result.lcsLength < 0) {
      result.failed = true;
    }
  } else {
    result.failed = true;
  }
  result.executionTimeMs = nowMs() - start;

  if (!result.skipped && !result.failed) {
    const totalLength = seqA.length + seqB.length;
    result.dice = totalLength > 0 ? ((2 * result.lcsLength) / totalLength) * 100 : 0;

    let i = 0;
    let j = 0;
    let intersection = 0;
    while (i < seqA.length && j < seqB.length) {
      if (seqA[i] === seqB[j]) {
        intersection++;
        i++;
        j++;
      } else if (seqA[i] < seqB[j]) {
        i++;
      } else {
        j++;
      }
    }
    const union = seqA.length + seqB.length - intersection;
    result.jaccard = union > 0 ? (intersection / union) * 100 : 0;
    result.meetsThreshold = result.dice >= threshold;
  }

  return result;
}

export function loadAccountSequence(parsed, targetId, inputSize) {
  if (!Number.isInteger(inputSize) || inputSize < 1 || inputSize > BATAS_INPUT_SIZE) {
    return { error: `Ukuran input harus berada pada rentang 1 sampai ${BATAS_INPUT_SIZE}.` };
  }
  const rawCircles = parsed.memberCircles.get(targetId);
  if (!rawCircles || rawCircles.length === 0) {
    return { error: `Akun ${targetId} tidak memiliki keanggotaan circle pada dataset ini.` };
  }
  const uniqueCircles = sortUniqueNumeric(rawCircles);
  return { sequence: uniqueCircles.slice(0, Math.min(inputSize, uniqueCircles.length)) };
}

export function analyzeFromParsed(parsed, { accountA, accountB, algorithm, inputSize, threshold }) {
  if (!Number.isInteger(accountA) || accountA < 0 || !Number.isInteger(accountB) || accountB < 0) {
    throw new Error('ID akun harus berupa bilangan bulat yang valid.');
  }
  if (!Number.isInteger(inputSize) || inputSize < 1 || inputSize > BATAS_INPUT_SIZE) {
    throw new Error('Ukuran input harus berada pada rentang 1 sampai 1.000.');
  }
  if (!Number.isFinite(threshold) || threshold < 0 || threshold > 100) {
    throw new Error('Ambang Dice harus berada pada rentang 0 sampai 100%.');
  }
  if (algorithm !== 'iterative' && algorithm !== 'recursive') {
    throw new Error('Pilih algoritma LCS yang tersedia.');
  }

  const loadedA = loadAccountSequence(parsed, accountA, inputSize);
  if (loadedA.error) throw new Error(loadedA.error);
  const loadedB = loadAccountSequence(parsed, accountB, inputSize);
  if (loadedB.error) throw new Error(loadedB.error);

  const sequenceA = loadedA.sequence;
  const sequenceB = loadedB.sequence;

  if (algorithm === 'recursive' && sequenceA.length + sequenceB.length > BATAS_REKURSIF_TOTAL) {
    return {
      success: true,
      algorithm: 'recursive',
      accountA,
      accountB,
      sequenceA,
      sequenceB,
      lengthA: sequenceA.length,
      lengthB: sequenceB.length,
      lcsLength: null,
      dice: null,
      jaccard: null,
      threshold,
      similarityStatus: null,
      executionTimeMs: null,
      timeToLimitMs: null,
      steps: 0,
      status: 'skipped',
      reason: 'Jumlah elemen sekuens melebihi batas rekursif aman 26.',
    };
  }

  const hasil = ujiLCS(sequenceA, sequenceB, algorithm, threshold);
  if (hasil.skipped) {
    return {
      success: true,
      algorithm,
      accountA,
      accountB,
      sequenceA,
      sequenceB,
      lengthA: hasil.lengthA,
      lengthB: hasil.lengthB,
      lcsLength: null,
      dice: null,
      jaccard: null,
      threshold,
      similarityStatus: null,
      executionTimeMs: null,
      timeToLimitMs: hasil.executionTimeMs,
      steps: hasil.steps,
      status: 'skipped',
      reason: 'Batas 50.000.000 langkah tercapai; hasil LCS tidak dilaporkan.',
    };
  }
  if (hasil.failed) {
    return {
      success: true,
      algorithm,
      accountA,
      accountB,
      sequenceA,
      sequenceB,
      lengthA: hasil.lengthA,
      lengthB: hasil.lengthB,
      lcsLength: null,
      dice: null,
      jaccard: null,
      threshold,
      similarityStatus: null,
      executionTimeMs: null,
      timeToLimitMs: null,
      steps: hasil.steps,
      status: 'failed',
      reason: 'Alokasi memori atau metode LCS gagal.',
    };
  }

  return {
    success: true,
    algorithm,
    accountA,
    accountB,
    sequenceA,
    sequenceB,
    lengthA: hasil.lengthA,
    lengthB: hasil.lengthB,
    lcsLength: hasil.lcsLength,
    dice: hasil.dice,
    jaccard: hasil.jaccard,
    threshold,
    similarityStatus: hasil.meetsThreshold ? 'meets_threshold' : 'below_threshold',
    executionTimeMs: hasil.executionTimeMs,
    timeToLimitMs: null,
    steps: hasil.steps,
    status: 'completed',
    reason: null,
  };
}

export function runSyntheticBenchmark({ sizes, recursiveLimit = BATAS_REKURSIF_TOTAL }) {
  if (!Array.isArray(sizes) || sizes.length < 1 || sizes.length > 20 ||
      sizes.some((n) => !Number.isInteger(n) || n < 1 || n > BATAS_INPUT_SIZE)) {
    throw new Error('Masukkan 1 sampai 20 ukuran benchmark dengan rentang 1–1.000.');
  }
  if (!Number.isInteger(recursiveLimit) || recursiveLimit < 0 || recursiveLimit > BATAS_REKURSIF_TOTAL) {
    throw new Error('Batas elemen rekursif harus berada pada rentang 0 sampai 26.');
  }

  const rows = [];
  for (const n of sizes) {
    const seqA = new Array(n);
    const seqB = new Array(n);
    for (let i = 0; i < n; i++) {
      seqA[i] = i;
      seqB[i] = n + i;
    }

    let lcsIterative = -1;
    let totalIterMs = 0;
    let iterOk = true;
    for (let run = 0; run < 5 && iterOk; run++) {
      const hasil = ujiLCS(seqA, seqB, 'iterative', 0);
      if (hasil.failed || hasil.skipped) {
        iterOk = false;
      } else {
        lcsIterative = hasil.lcsLength;
        totalIterMs += hasil.executionTimeMs;
      }
    }
    const iterativeTimeMs = iterOk ? totalIterMs / 5 : null;

    let recDone = false;
    let stepLimitReached = false;
    let lcsRecursive = null;
    let recursiveTimeMs = null;
    let recursiveTimeToLimitMs = null;

    if (iterOk && 2 * n <= recursiveLimit) {
      let totalRecMs = 0;
      let completedRuns = 0;
      recDone = true;
      for (let run = 0; run < 3 && recDone; run++) {
        const hasil = ujiLCS(seqA, seqB, 'recursive', 0);
        if (hasil.skipped) {
          recDone = false;
          stepLimitReached = true;
          recursiveTimeToLimitMs = hasil.executionTimeMs;
        } else if (hasil.failed || hasil.lcsLength !== lcsIterative) {
          recDone = false;
        } else {
          lcsRecursive = hasil.lcsLength;
          totalRecMs += hasil.executionTimeMs;
          completedRuns++;
        }
      }
      if (recDone && completedRuns > 0) {
        recursiveTimeMs = totalRecMs / completedRuns;
      }
    }

    let recursiveStatus = 'Rekursif gagal';
    if (!iterOk) {
      recursiveStatus = 'Iteratif gagal';
    } else if (2 * n > recursiveLimit) {
      recursiveStatus = 'Dilewati: batas ukuran';
    } else if (recDone) {
      recursiveStatus = 'Selesai';
    } else if (stepLimitReached) {
      recursiveStatus = 'Dilewati: batas langkah';
    }

    rows.push({
      inputSize: n,
      lcsIterative: iterOk ? lcsIterative : null,
      iterativeTimeMs,
      lcsRecursive,
      recursiveTimeMs,
      recursiveTimeToLimitMs,
      recursiveStatus,
    });
  }

  return {
    success: true,
    sizes: rows,
    iterations: { iterative: 5, recursive: 3 },
    recursiveElementLimit: recursiveLimit,
    recursiveStepLimit: BATAS_LANGKAH,
  };
}

export async function fetchStaticManifest() {
  if (manifestCache) return manifestCache;
  const response = await fetch(withBase('data/manifest.json'));
  if (!response.ok) {
    throw new Error('Gagal memuat daftar dataset statis.');
  }
  const data = await response.json();
  if (!data?.success || !Array.isArray(data.datasets)) {
    throw new Error('Manifest dataset statis tidak valid.');
  }
  manifestCache = data;
  return data;
}

export async function fetchStaticDataset(egoId) {
  if (!/^\d+$/.test(String(egoId))) {
    throw new Error('ID ego network tidak valid.');
  }
  const key = String(egoId);
  if (circlesCache.has(key)) return circlesCache.get(key);
  const response = await fetch(withBase(`data/${key}.circles`));
  if (!response.ok) {
    throw new Error(`Ego network ${key} tidak tersedia sebagai file .circles.`);
  }
  const text = await response.text();
  const parsed = parseCirclesText(text);
  circlesCache.set(key, parsed);
  return parsed;
}
