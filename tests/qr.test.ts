import assert from 'node:assert/strict';
import test from 'node:test';
import { encodeQrMatrix, renderQrSvg } from '../src/qr.ts';

function assertFinderAt(
  modules: Uint8Array,
  size: number,
  top: number,
  left: number
): void {
  for (let dr = 0; dr < 7; dr++) {
    for (let dc = 0; dc < 7; dc++) {
      const isBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
      const isCenter = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
      const expected = isBorder || isCenter ? 1 : 0;
      const actual = modules[(top + dr) * size + (left + dc)];
      assert.equal(
        actual,
        expected,
        `Finder mismatch at (${top + dr}, ${left + dc}): expected ${expected}, got ${actual}`
      );
    }
  }
}

test('encodeQrMatrix produces ISO 18004 compliant finder, timing, and dark modules', () => {
  const uri = 'https://packlink-eu.pages.dev/01/04006381333931/10/LOT2026A';
  const qr = encodeQrMatrix(uri, 'M');

  assert.ok(qr.version >= 3 && qr.version <= 10);
  assert.equal(qr.size, qr.version * 4 + 17);
  assert.equal(qr.modules.length, qr.size * qr.size);

  // Three 7x7 finder patterns
  assertFinderAt(qr.modules, qr.size, 0, 0);
  assertFinderAt(qr.modules, qr.size, 0, qr.size - 7);
  assertFinderAt(qr.modules, qr.size, qr.size - 7, 0);

  // Timing patterns alternating on row 6 and col 6
  for (let i = 8; i < qr.size - 8; i++) {
    const expected = i % 2 === 0 ? 1 : 0;
    assert.equal(qr.modules[6 * qr.size + i], expected);
    assert.equal(qr.modules[i * qr.size + 6], expected);
  }

  // Mandatory dark module at (4*version + 9, 8)
  assert.equal(qr.modules[(4 * qr.version + 9) * qr.size + 8], 1);
});

test('encodeQrMatrix is deterministic and supports all ECC levels', () => {
  const payload = 'https://packlink-eu.pages.dev/01/04006381333931';
  const a = encodeQrMatrix(payload, 'Q');
  const b = encodeQrMatrix(payload, 'Q');
  assert.equal(a.version, b.version);
  assert.equal(a.mask, b.mask);
  assert.deepEqual(a.modules, b.modules);

  for (const ecc of ['L', 'M', 'Q', 'H'] as const) {
    const res = encodeQrMatrix(payload, ecc);
    assert.equal(res.ecc, ecc);
    assert.ok(res.size >= 21);
  }
});

test('renderQrSvg outputs crisp vector SVG with escaped Decision 97/129/EC badge', () => {
  const svg = renderQrSvg('https://packlink-eu.pages.dev/01/04006381333931', {
    ecc: 'M',
    badgeLabel: 'PAP 21 & <CONAI>',
    captionLabel: 'GTIN 04006381333931',
  });

  assert.ok(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"'));
  assert.ok(svg.endsWith('</svg>'));
  assert.ok(svg.includes('<path d="M'));
  assert.ok(svg.includes('PAP 21 &amp; &lt;CONAI&gt;'));
  assert.ok(svg.includes('GTIN 04006381333931'));
});

test('QR SVG generation completes rapidly without external binaries', () => {
  const start = performance.now();
  for (let i = 0; i < 10; i++) {
    renderQrSvg(`https://packlink-eu.pages.dev/01/04006381333931/21/SN${i}`, {
      badgeLabel: 'PET 01',
    });
  }
  const avgMs = (performance.now() - start) / 10;
  assert.ok(avgMs < 20, `Expected fast pure-TS QR rendering, got ${avgMs.toFixed(2)}ms`);
});
