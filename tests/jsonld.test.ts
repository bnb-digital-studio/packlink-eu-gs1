import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildGs1Linkset,
  buildProductJsonLd,
  type ProductPassportRecord,
} from '../src/jsonld.ts';

const SAMPLE_PRODUCT: ProductPassportRecord = {
  id: 'prod_1',
  tenantId: 'ten_1',
  gtin14: '04006381333931',
  brandName: 'Alba Packaging Srl',
  productName: 'Organic Extra Virgin Olive Oil 500ml',
  sku: 'EVO-500-IT',
  netWeight: '500 ml',
  originCountry: 'IT',
  ppwrCompliant: true,
  packagingComponents: [
    { componentName: 'Bottle', materialCode: 'GL 71', weightGrams: 320, recycledContentPct: 80 },
    { componentName: 'Cap', materialCode: 'ALU 41', weightGrams: 6, separable: true },
  ],
};

test('buildProductJsonLd emits schema.org + w3id.org/dpp + localized packaging guidance', () => {
  const doc = buildProductJsonLd(SAMPLE_PRODUCT, {
    baseUrl: 'https://packlink-eu.pages.dev',
    lot: 'LOT26',
    country: 'IT',
  });

  assert.equal(doc['@id'], 'https://packlink-eu.pages.dev/01/04006381333931/10/LOT26');
  assert.deepEqual(doc['@type'], ['Product', 'dpp:DigitalProductPassport']);
  assert.equal(doc.gtin14, '04006381333931');
  assert.equal(doc.gtin13, '4006381333931');
  assert.equal(doc['gs1:hasBatchLotNumber'], 'LOT26');
  assert.equal(doc['dpp:ppwrCompliant'], true);

  const materials = doc['dpp:decision97129EC'] as Array<{
    materialCode: string;
    disposalGuidance: { locale: string; framework: string };
  }>;
  assert.equal(materials.length, 2);
  assert.equal(materials[0]!.materialCode, 'GL 71');
  assert.equal(materials[0]!.disposalGuidance.locale, 'IT');
  assert.match(materials[0]!.disposalGuidance.framework, /CONAI/);
});

test('buildGs1Linkset generates RFC 9264 linkset with pip, dpp, and recyclingInfo', () => {
  const linkset = buildGs1Linkset(SAMPLE_PRODUCT, {
    baseUrl: 'https://packlink-eu.pages.dev',
  }) as { linkset: Array<Record<string, unknown>> };

  assert.equal(linkset.linkset.length, 1);
  const entry = linkset.linkset[0]!;
  assert.equal(entry.anchor, 'https://packlink-eu.pages.dev/01/04006381333931');
  assert.ok(Array.isArray(entry['https://gs1.org/voc/dpp']));
  assert.ok(Array.isArray(entry['https://gs1.org/voc/recyclingInfo']));
});
