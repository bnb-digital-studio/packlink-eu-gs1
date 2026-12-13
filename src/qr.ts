/**
 * Pure-TypeScript ISO/IEC 18004 QR Code Matrix Encoder (Versions 1–10, Byte Mode, ECC L/M/Q/H)
 * and crisp Vector SVG Renderer with optional EU Decision 97/129/EC badge footer.
 * Zero external native or image dependencies — runs in <3ms on Cloudflare Workers.
 */

export type QrEccLevel = 'L' | 'M' | 'Q' | 'H';

export interface QrMatrixResult {
  version: number;
  size: number;
  ecc: QrEccLevel;
  mask: number;
  modules: Uint8Array; // Row-major 0 (light) / 1 (dark), length = size * size
}

export interface QrSvgOptions {
  ecc?: QrEccLevel;
  quietZone?: number;
  moduleSize?: number;
  foreground?: string;
  background?: string;
  badgeLabel?: string;
  captionLabel?: string;
}

interface EccBlockSpec {
  totalCodewords: number;
  ecPerBlock: number;
  g1Blocks: number;
  g1DataCw: number;
  g2Blocks: number;
  g2DataCw: number;
}

const ECC_INDICATOR: Record<QrEccLevel, number> = {
  L: 1, // 01
  M: 0, // 00
  Q: 3, // 11
  H: 2, // 10
};

// ISO/IEC 18004 ECC & Block Table for Versions 1..10
const VERSION_TABLE: Record<number, Record<QrEccLevel, EccBlockSpec>> = {
  1: {
    L: { totalCodewords: 26, ecPerBlock: 7, g1Blocks: 1, g1DataCw: 19, g2Blocks: 0, g2DataCw: 0 },
    M: { totalCodewords: 26, ecPerBlock: 10, g1Blocks: 1, g1DataCw: 16, g2Blocks: 0, g2DataCw: 0 },
    Q: { totalCodewords: 26, ecPerBlock: 13, g1Blocks: 1, g1DataCw: 13, g2Blocks: 0, g2DataCw: 0 },
    H: { totalCodewords: 26, ecPerBlock: 17, g1Blocks: 1, g1DataCw: 9, g2Blocks: 0, g2DataCw: 0 },
  },
  2: {
    L: { totalCodewords: 44, ecPerBlock: 10, g1Blocks: 1, g1DataCw: 34, g2Blocks: 0, g2DataCw: 0 },
    M: { totalCodewords: 44, ecPerBlock: 16, g1Blocks: 1, g1DataCw: 28, g2Blocks: 0, g2DataCw: 0 },
    Q: { totalCodewords: 44, ecPerBlock: 22, g1Blocks: 1, g1DataCw: 22, g2Blocks: 0, g2DataCw: 0 },
    H: { totalCodewords: 44, ecPerBlock: 28, g1Blocks: 1, g1DataCw: 16, g2Blocks: 0, g2DataCw: 0 },
  },
  3: {
    L: { totalCodewords: 70, ecPerBlock: 15, g1Blocks: 1, g1DataCw: 55, g2Blocks: 0, g2DataCw: 0 },
    M: { totalCodewords: 70, ecPerBlock: 26, g1Blocks: 1, g1DataCw: 44, g2Blocks: 0, g2DataCw: 0 },
    Q: { totalCodewords: 70, ecPerBlock: 18, g1Blocks: 2, g1DataCw: 17, g2Blocks: 0, g2DataCw: 0 },
    H: { totalCodewords: 70, ecPerBlock: 22, g1Blocks: 2, g1DataCw: 13, g2Blocks: 0, g2DataCw: 0 },
  },
  4: {
    L: { totalCodewords: 100, ecPerBlock: 20, g1Blocks: 1, g1DataCw: 80, g2Blocks: 0, g2DataCw: 0 },
    M: { totalCodewords: 100, ecPerBlock: 18, g1Blocks: 2, g1DataCw: 32, g2Blocks: 0, g2DataCw: 0 },
    Q: { totalCodewords: 100, ecPerBlock: 26, g1Blocks: 2, g1DataCw: 24, g2Blocks: 0, g2DataCw: 0 },
    H: { totalCodewords: 100, ecPerBlock: 16, g1Blocks: 4, g1DataCw: 9, g2Blocks: 0, g2DataCw: 0 },
  },
  5: {
    L: { totalCodewords: 134, ecPerBlock: 26, g1Blocks: 1, g1DataCw: 108, g2Blocks: 0, g2DataCw: 0 },
    M: { totalCodewords: 134, ecPerBlock: 24, g1Blocks: 2, g1DataCw: 43, g2Blocks: 0, g2DataCw: 0 },
    Q: { totalCodewords: 134, ecPerBlock: 18, g1Blocks: 2, g1DataCw: 15, g2Blocks: 2, g2DataCw: 16 },
    H: { totalCodewords: 134, ecPerBlock: 22, g1Blocks: 2, g1DataCw: 11, g2Blocks: 2, g2DataCw: 12 },
  },
  6: {
    L: { totalCodewords: 172, ecPerBlock: 18, g1Blocks: 2, g1DataCw: 68, g2Blocks: 0, g2DataCw: 0 },
    M: { totalCodewords: 172, ecPerBlock: 16, g1Blocks: 4, g1DataCw: 27, g2Blocks: 0, g2DataCw: 0 },
    Q: { totalCodewords: 172, ecPerBlock: 24, g1Blocks: 4, g1DataCw: 19, g2Blocks: 0, g2DataCw: 0 },
    H: { totalCodewords: 172, ecPerBlock: 28, g1Blocks: 4, g1DataCw: 15, g2Blocks: 0, g2DataCw: 0 },
  },
  7: {
    L: { totalCodewords: 196, ecPerBlock: 20, g1Blocks: 2, g1DataCw: 78, g2Blocks: 0, g2DataCw: 0 },
    M: { totalCodewords: 196, ecPerBlock: 18, g1Blocks: 4, g1DataCw: 31, g2Blocks: 0, g2DataCw: 0 },
    Q: { totalCodewords: 196, ecPerBlock: 18, g1Blocks: 2, g1DataCw: 14, g2Blocks: 4, g2DataCw: 15 },
    H: { totalCodewords: 196, ecPerBlock: 26, g1Blocks: 4, g1DataCw: 13, g2Blocks: 1, g2DataCw: 14 },
  },
  8: {
    L: { totalCodewords: 242, ecPerBlock: 24, g1Blocks: 2, g1DataCw: 97, g2Blocks: 0, g2DataCw: 0 },
    M: { totalCodewords: 242, ecPerBlock: 22, g1Blocks: 2, g1DataCw: 38, g2Blocks: 2, g2DataCw: 39 },
    Q: { totalCodewords: 242, ecPerBlock: 22, g1Blocks: 4, g1DataCw: 18, g2Blocks: 2, g2DataCw: 19 },
    H: { totalCodewords: 242, ecPerBlock: 26, g1Blocks: 4, g1DataCw: 14, g2Blocks: 2, g2DataCw: 15 },
  },
  9: {
    L: { totalCodewords: 292, ecPerBlock: 30, g1Blocks: 2, g1DataCw: 116, g2Blocks: 0, g2DataCw: 0 },
    M: { totalCodewords: 292, ecPerBlock: 22, g1Blocks: 3, g1DataCw: 36, g2Blocks: 2, g2DataCw: 37 },
    Q: { totalCodewords: 292, ecPerBlock: 20, g1Blocks: 4, g1DataCw: 16, g2Blocks: 4, g2DataCw: 17 },
    H: { totalCodewords: 292, ecPerBlock: 24, g1Blocks: 4, g1DataCw: 12, g2Blocks: 4, g2DataCw: 13 },
  },
  10: {
    L: { totalCodewords: 346, ecPerBlock: 18, g1Blocks: 2, g1DataCw: 68, g2Blocks: 2, g2DataCw: 69 },
    M: { totalCodewords: 346, ecPerBlock: 26, g1Blocks: 4, g1DataCw: 43, g2Blocks: 1, g2DataCw: 44 },
    Q: { totalCodewords: 346, ecPerBlock: 24, g1Blocks: 6, g1DataCw: 19, g2Blocks: 2, g2DataCw: 20 },
    H: { totalCodewords: 346, ecPerBlock: 28, g1Blocks: 6, g1DataCw: 15, g2Blocks: 2, g2DataCw: 16 },
  },
};

const ALIGNMENT_COORDS: Record<number, number[]> = {
  1: [],
  2: [6, 18],
  3: [6, 22],
  4: [6, 26],
  5: [6, 30],
  6: [6, 34],
  7: [6, 22, 38],
  8: [6, 24, 42],
  9: [6, 26, 46],
  10: [6, 28, 50],
};

// Precompute GF(256) log/exp tables with primitive polynomial 0x11d
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) {
      x ^= 0x11d;
    }
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255]!;
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a]! + GF_LOG[b]!]!;
}

function rsGeneratorPoly(ecCount: number): Uint8Array {
  let poly = new Uint8Array([1]);
  for (let i = 0; i < ecCount; i++) {
    const next = new Uint8Array(poly.length + 1);
    const factor = GF_EXP[i]!;
    for (let j = 0; j < poly.length; j++) {
      next[j] = (next[j] ?? 0) ^ poly[j]!;
      next[j + 1] = (next[j + 1] ?? 0) ^ gfMul(poly[j]!, factor);
    }
    poly = next;
  }
  return poly;
}

function rsEncodeBlock(data: Uint8Array, ecCount: number): Uint8Array {
  const gen = rsGeneratorPoly(ecCount);
  const msg = new Uint8Array(data.length + ecCount);
  msg.set(data, 0);

  for (let i = 0; i < data.length; i++) {
    const coef = msg[i]!;
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j++) {
        msg[i + j] = (msg[i + j] ?? 0) ^ gfMul(gen[j]!, coef);
      }
    }
  }
  return msg.slice(data.length);
}

function selectVersion(byteLength: number, ecc: QrEccLevel): number {
  for (let v = 1; v <= 10; v++) {
    const spec = VERSION_TABLE[v]![ecc];
    const dataCw = spec.g1Blocks * spec.g1DataCw + spec.g2Blocks * spec.g2DataCw;
    const countBits = v <= 9 ? 8 : 16;
    const neededBits = 4 + countBits + byteLength * 8;
    if (neededBits <= dataCw * 8) {
      return v;
    }
  }
  throw new Error(
    `QR payload too long (${byteLength} UTF-8 bytes) for Versions 1–10 at ECC ${ecc}.`
  );
}

function buildCodewords(bytes: Uint8Array, version: number, ecc: QrEccLevel): Uint8Array {
  const spec = VERSION_TABLE[version]![ecc];
  const dataCwCapacity = spec.g1Blocks * spec.g1DataCw + spec.g2Blocks * spec.g2DataCw;
  const maxBits = dataCwCapacity * 8;

  const bits: number[] = [];
  const pushBits = (val: number, count: number) => {
    for (let i = count - 1; i >= 0; i--) {
      bits.push((val >>> i) & 1);
    }
  };

  // Byte mode indicator (0100)
  pushBits(0b0100, 4);
  // Character count indicator
  pushBits(bytes.length, version <= 9 ? 8 : 16);
  // UTF-8 bytes
  for (const b of bytes) {
    pushBits(b, 8);
  }
  // Terminator (up to 4 zero bits)
  const terminatorLen = Math.min(4, maxBits - bits.length);
  for (let i = 0; i < terminatorLen; i++) bits.push(0);
  // Align to byte boundary
  while (bits.length % 8 !== 0) bits.push(0);

  const dataBytes = new Uint8Array(dataCwCapacity);
  for (let i = 0; i < bits.length / 8; i++) {
    let byte = 0;
    for (let b = 0; b < 8; b++) {
      byte = (byte << 1) | bits[i * 8 + b]!;
    }
    dataBytes[i] = byte;
  }

  // Pad codewords alternating 0xEC and 0x11
  const padBytes = [0xec, 0x11];
  for (let i = bits.length / 8, p = 0; i < dataCwCapacity; i++, p++) {
    dataBytes[i] = padBytes[p % 2]!;
  }

  // Split into blocks and compute ECC
  const dataBlocks: Uint8Array[] = [];
  const eccBlocks: Uint8Array[] = [];
  let offset = 0;

  for (let b = 0; b < spec.g1Blocks; b++) {
    const slice = dataBytes.slice(offset, offset + spec.g1DataCw);
    dataBlocks.push(slice);
    eccBlocks.push(rsEncodeBlock(slice, spec.ecPerBlock));
    offset += spec.g1DataCw;
  }
  for (let b = 0; b < spec.g2Blocks; b++) {
    const slice = dataBytes.slice(offset, offset + spec.g2DataCw);
    dataBlocks.push(slice);
    eccBlocks.push(rsEncodeBlock(slice, spec.ecPerBlock));
    offset += spec.g2DataCw;
  }

  // Interleave data codewords, then ECC codewords
  const out = new Uint8Array(spec.totalCodewords);
  let outIdx = 0;
  const maxDataLen = Math.max(spec.g1DataCw, spec.g2DataCw);

  for (let col = 0; col < maxDataLen; col++) {
    for (const block of dataBlocks) {
      if (col < block.length) {
        out[outIdx++] = block[col]!;
      }
    }
  }
  for (let col = 0; col < spec.ecPerBlock; col++) {
    for (const block of eccBlocks) {
      out[outIdx++] = block[col]!;
    }
  }

  return out;
}

function computeFormatBits(ecc: QrEccLevel, mask: number): number {
  const data = (ECC_INDICATOR[ecc] << 3) | mask;
  let rem = data << 10;
  for (let i = 14; i >= 10; i--) {
    if ((rem >>> i) & 1) {
      rem ^= 0x537 << (i - 10);
    }
  }
  return ((data << 10) | rem) ^ 0x5412;
}

function computeVersionBits(version: number): number {
  let rem = version << 12;
  for (let i = 17; i >= 12; i--) {
    if ((rem >>> i) & 1) {
      rem ^= 0x1f25 << (i - 12);
    }
  }
  return (version << 12) | rem;
}

function applyMaskRule(mask: number, row: number, col: number): boolean {
  switch (mask) {
    case 0:
      return (row + col) % 2 === 0;
    case 1:
      return row % 2 === 0;
    case 2:
      return col % 3 === 0;
    case 3:
      return (row + col) % 3 === 0;
    case 4:
      return (Math.floor(row / 2) + Math.floor(col / 3)) % 2 === 0;
    case 5:
      return ((row * col) % 2) + ((row * col) % 3) === 0;
    case 6:
      return (((row * col) % 2) + ((row * col) % 3)) % 2 === 0;
    case 7:
      return (((row + col) % 2) + ((row * col) % 3)) % 2 === 0;
    default:
      return false;
  }
}

function evaluatePenalty(modules: Uint8Array, size: number): number {
  let penalty = 0;

  // N1: 5+ consecutive same-color modules in row or column
  for (let r = 0; r < size; r++) {
    let runColor = modules[r * size]!;
    let runLen = 1;
    for (let c = 1; c < size; c++) {
      const val = modules[r * size + c]!;
      if (val === runColor) {
        runLen++;
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5);
        runColor = val;
        runLen = 1;
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5);
  }

  for (let c = 0; c < size; c++) {
    let runColor = modules[c]!;
    let runLen = 1;
    for (let r = 1; r < size; r++) {
      const val = modules[r * size + c]!;
      if (val === runColor) {
        runLen++;
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5);
        runColor = val;
        runLen = 1;
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5);
  }

  // N2: 2x2 blocks of same color
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const v = modules[r * size + c]!;
      if (
        v === modules[r * size + c + 1] &&
        v === modules[(r + 1) * size + c] &&
        v === modules[(r + 1) * size + c + 1]
      ) {
        penalty += 3;
      }
    }
  }

  // N3: 1:1:3:1:1 pattern with 4 light modules on either side
  const isPattern = (arr: number[]): boolean =>
    arr[0] === 1 && arr[1] === 0 && arr[2] === 1 && arr[3] === 1 && arr[4] === 1 && arr[5] === 0 && arr[6] === 1;

  for (let r = 0; r < size; r++) {
    for (let c = 0; c <= size - 11; c++) {
      const slice: number[] = [];
      for (let k = 0; k < 11; k++) slice.push(modules[r * size + c + k]!);
      if (
        (slice[0] === 0 && slice[1] === 0 && slice[2] === 0 && slice[3] === 0 && isPattern(slice.slice(4))) ||
        (isPattern(slice.slice(0, 7)) && slice[7] === 0 && slice[8] === 0 && slice[9] === 0 && slice[10] === 0)
      ) {
        penalty += 40;
      }
    }
  }

  for (let c = 0; c < size; c++) {
    for (let r = 0; r <= size - 11; r++) {
      const slice: number[] = [];
      for (let k = 0; k < 11; k++) slice.push(modules[(r + k) * size + c]!);
      if (
        (slice[0] === 0 && slice[1] === 0 && slice[2] === 0 && slice[3] === 0 && isPattern(slice.slice(4))) ||
        (isPattern(slice.slice(0, 7)) && slice[7] === 0 && slice[8] === 0 && slice[9] === 0 && slice[10] === 0)
      ) {
        penalty += 40;
      }
    }
  }

  // N4: dark module percentage deviation from 50%
  let darkCount = 0;
  for (let i = 0; i < modules.length; i++) {
    if (modules[i] === 1) darkCount++;
  }
  const percent = (darkCount * 100) / (size * size);
  const k = Math.floor(Math.abs(percent - 50) / 5);
  penalty += k * 10;

  return penalty;
}

/**
 * Encodes a UTF-8 string into a deterministic ISO/IEC 18004 QR Code matrix.
 */
export function encodeQrMatrix(text: string, ecc: QrEccLevel = 'M'): QrMatrixResult {
  const bytes = new TextEncoder().encode(text);
  const version = selectVersion(bytes.length, ecc);
  const size = version * 4 + 17;
  const codewords = buildCodewords(bytes, version, ecc);

  const base = new Uint8Array(size * size);
  const isFunction = new Uint8Array(size * size);

  const setFunc = (r: number, c: number, dark: boolean) => {
    if (r < 0 || r >= size || c < 0 || c >= size) return;
    base[r * size + c] = dark ? 1 : 0;
    isFunction[r * size + c] = 1;
  };

  // Place 7x7 finder pattern + 1-module separator around it
  const placeFinder = (top: number, left: number) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = top + dr;
        const c = left + dc;
        if (r < 0 || r >= size || c < 0 || c >= size) continue;
        const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const isBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
        const isCenter = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        setFunc(r, c, inOuter && (isBorder || isCenter));
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  // Alignment patterns (version >= 2)
  const coords = ALIGNMENT_COORDS[version] ?? [];
  for (const ar of coords) {
    for (const ac of coords) {
      if (isFunction[ar * size + ac] === 1) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const isEdge = Math.abs(dr) === 2 || Math.abs(dc) === 2;
          const isCenter = dr === 0 && dc === 0;
          setFunc(ar + dr, ac + dc, isEdge || isCenter);
        }
      }
    }
  }

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    const dark = i % 2 === 0;
    if (isFunction[6 * size + i] === 0) setFunc(6, i, dark);
    if (isFunction[i * size + 6] === 0) setFunc(i, 6, dark);
  }

  // Dark module
  setFunc(4 * version + 9, 8, true);

  // Reserve format info cells
  for (let i = 0; i <= 8; i++) {
    if (isFunction[8 * size + i] === 0) isFunction[8 * size + i] = 1;
    if (isFunction[i * size + 8] === 0) isFunction[i * size + 8] = 1;
  }
  for (let i = 0; i < 8; i++) {
    isFunction[8 * size + (size - 1 - i)] = 1;
    if (i < 7) isFunction[(size - 1 - i) * size + 8] = 1;
  }

  // Version info (version >= 7)
  if (version >= 7) {
    const vBits = computeVersionBits(version);
    for (let i = 0; i < 18; i++) {
      const bit = ((vBits >>> i) & 1) === 1;
      const r = Math.floor(i / 3);
      const c = size - 11 + (i % 3);
      setFunc(r, c, bit);
      setFunc(c, r, bit);
    }
  }

  // Place data & ECC bits in zig-zag order
  let bitIdx = 0;
  const totalBits = codewords.length * 8;
  let upward = true;

  for (let col = size - 1; col >= 1; col -= 2) {
    if (col === 6) col--; // Skip vertical timing column
    for (let step = 0; step < size; step++) {
      const r = upward ? size - 1 - step : step;
      for (const c of [col, col - 1]) {
        if (isFunction[r * size + c] === 0) {
          let bit = 0;
          if (bitIdx < totalBits) {
            const byte = codewords[bitIdx >>> 3]!;
            bit = (byte >>> (7 - (bitIdx & 7))) & 1;
            bitIdx++;
          }
          base[r * size + c] = bit;
        }
      }
    }
    upward = !upward;
  }

  // Try all 8 masks and choose lowest ISO penalty
  let bestMask = 0;
  let bestPenalty = Number.POSITIVE_INFINITY;
  let bestModules = new Uint8Array(size * size);

  const writeFormatInfo = (grid: Uint8Array, mask: number) => {
    const fmt = computeFormatBits(ecc, mask);
    const getBit = (idx: number) => (fmt >>> idx) & 1;
    const hCols = [0, 1, 2, 3, 4, 5, 7, 8];
    const vRows = [7, 5, 4, 3, 2, 1, 0];
    for (let i = 0; i < 8; i++) {
      grid[8 * size + hCols[i]!] = getBit(14 - i);
      grid[8 * size + (size - 8 + i)] = getBit(7 - i);
    }
    for (let i = 0; i < 7; i++) {
      grid[vRows[i]! * size + 8] = getBit(6 - i);
      grid[(size - 1 - i) * size + 8] = getBit(14 - i);
    }
  };

  for (let mask = 0; mask < 8; mask++) {
    const candidate = new Uint8Array(base);
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (isFunction[r * size + c] === 0 && applyMaskRule(mask, r, c)) {
          candidate[r * size + c] = (candidate[r * size + c] ?? 0) ^ 1;
        }
      }
    }
    writeFormatInfo(candidate, mask);
    const penalty = evaluatePenalty(candidate, size);
    if (penalty < bestPenalty) {
      bestPenalty = penalty;
      bestMask = mask;
      bestModules = candidate;
    }
  }

  return { version, size, ecc, mask: bestMask, modules: bestModules };
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Renders a crisp, print-ready vector SVG for a GS1 Digital Link URI with an optional
 * Decision 97/129/EC packaging badge footer below the quiet zone.
 */
export function renderQrSvg(text: string, options: QrSvgOptions = {}): string {
  const ecc = options.ecc ?? 'M';
  const quietZone = options.quietZone ?? 4;
  const moduleSize = options.moduleSize ?? 6;
  const fg = options.foreground ?? '#0f172a';
  const bg = options.background ?? '#ffffff';
  const badgeLabel = options.badgeLabel?.trim();
  const captionLabel = options.captionLabel?.trim();

  const matrix = encodeQrMatrix(text, ecc);
  const totalModules = matrix.size + quietZone * 2;
  const qrPx = totalModules * moduleSize;
  const badgeHeight = badgeLabel ? (captionLabel ? 44 : 30) : captionLabel ? 24 : 0;
  const totalHeight = qrPx + badgeHeight;

  // Merge consecutive horizontal dark modules per row into clean SVG path segments
  const pathParts: string[] = [];
  for (let r = 0; r < matrix.size; r++) {
    let c = 0;
    while (c < matrix.size) {
      if (matrix.modules[r * matrix.size + c] === 1) {
        const start = c;
        while (c < matrix.size && matrix.modules[r * matrix.size + c] === 1) {
          c++;
        }
        const x = (quietZone + start) * moduleSize;
        const y = (quietZone + r) * moduleSize;
        const w = (c - start) * moduleSize;
        pathParts.push(`M${x} ${y}h${w}v${moduleSize}h-${w}z`);
      } else {
        c++;
      }
    }
  }

  const parts: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${qrPx} ${totalHeight}" width="${qrPx}" height="${totalHeight}" role="img" aria-label="GS1 Digital Link QR Code">`,
    `<rect width="${qrPx}" height="${totalHeight}" fill="${escapeXml(bg)}"/>`,
    `<path d="${pathParts.join('')}" fill="${escapeXml(fg)}"/>`,
  ];

  if (badgeLabel) {
    const pillW = Math.min(qrPx - 16, Math.max(108, badgeLabel.length * 8 + 24));
    const pillX = Math.round((qrPx - pillW) / 2);
    const pillY = qrPx - 2;
    parts.push(
      `<rect x="${pillX}" y="${pillY}" width="${pillW}" height="22" rx="4" fill="#1e3a8a"/>`,
      `<text x="${qrPx / 2}" y="${pillY + 15}" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="11" font-weight="700" fill="#ffffff">${escapeXml(badgeLabel)}</text>`
    );
  }

  if (captionLabel) {
    const captionY = badgeLabel ? qrPx + 34 : qrPx + 14;
    parts.push(
      `<text x="${qrPx / 2}" y="${captionY}" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="10" fill="#475569">${escapeXml(captionLabel)}</text>`
    );
  }

  parts.push('</svg>');
  return parts.join('');
}
