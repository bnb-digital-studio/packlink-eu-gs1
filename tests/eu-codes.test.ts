import assert from 'node:assert/strict';
import test from 'node:test';
import {
  findPackagingMaterial,
  getLocalizedDisposal,
  listPackagingCodes,
  resolveCountryLocale,
} from '../src/eu-codes.ts';

test('findPackagingMaterial resolves canonical Decision 97/129/EC codes and aliases', () => {
  assert.equal(findPackagingMaterial('PAP 21')?.code, 'PAP 21');
  assert.equal(findPackagingMaterial('pap21')?.code, 'PAP 21');
  assert.equal(findPackagingMaterial('21')?.code, 'PAP 21');
  assert.equal(findPackagingMaterial('PET 1')?.code, 'PET 01');
  assert.equal(findPackagingMaterial('ldpe04')?.code, 'LDPE 04');
  assert.equal(findPackagingMaterial('ALU 41')?.code, 'ALU 41');
  assert.equal(findPackagingMaterial('C/PAP 84')?.code, 'C/PAP 84');
  assert.equal(findPackagingMaterial('GL 71')?.code, 'GL 71');
  assert.equal(findPackagingMaterial('FOR 50')?.code, 'FOR 50');
  assert.equal(findPackagingMaterial('UNKNOWN 999'), undefined);
});

test('getLocalizedDisposal returns CONAI (IT), Triman (FR), ES, DE, and EN guidance', () => {
  const itPap = getLocalizedDisposal('PAP 20', 'IT');
  assert.ok(itPap);
  assert.equal(itPap.guidance.locale, 'IT');
  assert.match(itPap.guidance.framework, /CONAI/);
  assert.match(itPap.guidance.municipalNotice, /Comune/);

  const frPet = getLocalizedDisposal('PET 01', 'FR');
  assert.ok(frPet);
  assert.equal(frPet.guidance.locale, 'FR');
  assert.match(frPet.guidance.framework, /Triman/);

  const deGlass = getLocalizedDisposal('GL 72', 'DE');
  assert.ok(deGlass);
  assert.equal(deGlass.guidance.locale, 'DE');
  assert.match(deGlass.guidance.bin, /Altglas/);

  const esAlu = getLocalizedDisposal('ALU 41', 'ES');
  assert.ok(esAlu);
  assert.equal(esAlu.guidance.locale, 'ES');
  assert.match(esAlu.guidance.bin, /Amarillo/);

  const enFallback = getLocalizedDisposal('C/PAP 84', 'US');
  assert.ok(enFallback);
  assert.equal(enFallback.guidance.locale, 'EN');
  assert.match(enFallback.guidance.framework, /PPWR/);
});

test('resolveCountryLocale maps EU neighbors and falls back to EN', () => {
  assert.equal(resolveCountryLocale('it'), 'IT');
  assert.equal(resolveCountryLocale('AT'), 'DE');
  assert.equal(resolveCountryLocale('FR'), 'FR');
  assert.equal(resolveCountryLocale('JP'), 'EN');
  assert.equal(resolveCountryLocale(undefined), 'EN');
});

test('listPackagingCodes covers complete Decision 97/129/EC families and supports filtering', () => {
  const all = listPackagingCodes();
  assert.ok(all.length >= 22);
  const glass = listPackagingCodes('glass');
  assert.equal(glass.length, 3);
});
