import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildGs1DigitalLink,
  computeGtinCheckDigit,
  normalizeToGtin14,
  parseGs1DigitalLink,
  validateGtin,
} from '../src/gs1.ts';

test('computeGtinCheckDigit calculates GS1 Mod-10 check digits for GTIN-8/12/13/14 bases', () => {
  assert.equal(computeGtinCheckDigit('9638507'), '4');     // GTIN-8: 96385074
  assert.equal(computeGtinCheckDigit('03600029145'), '2'); // GTIN-12 UPC-A: 036000291452
  assert.equal(computeGtinCheckDigit('400638133393'), '1'); // GTIN-13 EAN-13: 4006381333931
  assert.equal(computeGtinCheckDigit('1061414100041'), '5'); // GTIN-14: 10614141000415
});

test('validateGtin accepts valid GTINs and rejects invalid check digits or lengths', () => {
  const g13 = validateGtin('4006381333931');
  assert.equal(g13.valid, true);
  assert.equal(g13.format, 'GTIN-13');
  assert.equal(g13.normalizedGtin14, '04006381333931');

  const g8 = validateGtin('96385074');
  assert.equal(g8.valid, true);
  assert.equal(g8.format, 'GTIN-8');
  assert.equal(g8.normalizedGtin14, '00000096385074');

  const badCheck = validateGtin('4006381333939');
  assert.equal(badCheck.valid, false);
  assert.equal(badCheck.expectedCheckDigit, '1');

  const badLen = validateGtin('12345');
  assert.equal(badLen.valid, false);

  const nonDigit = validateGtin('400638133393A');
  assert.equal(nonDigit.valid, false);
});

test('normalizeToGtin14 pads valid GTINs and throws on invalid GTINs', () => {
  assert.equal(normalizeToGtin14('036000291452'), '00036000291452');
  assert.throws(() => normalizeToGtin14('4006381333930'), /Invalid Mod-10 check digit/);
});

test('buildGs1DigitalLink and parseGs1DigitalLink round-trip /01/{gtin14}/10/{lot}/21/{serial}', () => {
  const uri = buildGs1DigitalLink({
    baseUrl: 'https://packlink-eu.pages.dev/',
    gtin: '4006381333931',
    lot: 'LOT-2026A',
    serial: 'SN9981',
  });
  assert.equal(
    uri,
    'https://packlink-eu.pages.dev/01/04006381333931/10/LOT-2026A/21/SN9981'
  );

  const parsed = parseGs1DigitalLink(uri + '?country=IT');
  assert.equal(parsed.valid, true);
  assert.equal(parsed.gtin14, '04006381333931');
  assert.equal(parsed.format, 'GTIN-14');
  assert.equal(parsed.lot, 'LOT-2026A');
  assert.equal(parsed.serial, 'SN9981');
  assert.equal(parsed.query.country, 'IT');
  assert.equal(parsed.canonicalPath, '/01/04006381333931/10/LOT-2026A/21/SN9981');
});

test('parseGs1DigitalLink rejects invalid GTINs or unknown path AIs', () => {
  const badGtin = parseGs1DigitalLink('/01/4006381333930');
  assert.equal(badGtin.valid, false);

  const badAi = parseGs1DigitalLink('/01/04006381333931/99/XYZ');
  assert.equal(badAi.valid, false);
  assert.match(badAi.error ?? '', /Unsupported GS1 AI/);
});
