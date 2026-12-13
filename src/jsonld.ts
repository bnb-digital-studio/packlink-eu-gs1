/**
 * Deterministic `schema.org` + `w3id.org/dpp` JSON-LD and GS1 Linkset builder
 * for EU Packaging & Digital Product Passports.
 */

import { getLocalizedDisposal, type SupportedLocale } from './eu-codes.ts';
import { buildGs1DigitalLink } from './gs1.ts';

export interface PackagingComponentInput {
  componentName: string; // e.g., "Bottle", "Cap", "Outer Box"
  materialCode: string;  // Decision 97/129/EC code e.g. "PET 01", "PAP 21"
  weightGrams?: number;
  recycledContentPct?: number;
  separable?: boolean;
}

export interface ProductPassportRecord {
  id: string;
  tenantId: string;
  gtin14: string;
  brandName: string;
  productName: string;
  sku?: string;
  description?: string;
  netWeight?: string;
  originCountry?: string;
  packagingComponents: PackagingComponentInput[];
  recyclingUrl?: string;
  ppwrCompliant: boolean;
  updatedAt?: string;
}

export interface JsonLdOptions {
  baseUrl: string;
  lot?: string;
  serial?: string;
  country?: string;
}

/**
 * Builds a deterministic `schema.org` + `w3id.org/dpp` JSON-LD document for a product passport.
 */
export function buildProductJsonLd(
  product: ProductPassportRecord,
  options: JsonLdOptions
): Record<string, unknown> {
  const canonicalUri = buildGs1DigitalLink({
    baseUrl: options.baseUrl,
    gtin: product.gtin14,
    lot: options.lot,
    serial: options.serial,
  });

  const gtin13 = product.gtin14.startsWith('0') ? product.gtin14.slice(1) : undefined;
  const country = options.country ?? 'EN';

  const packagingMaterials = product.packagingComponents.map((comp) => {
    const localized = getLocalizedDisposal(comp.materialCode, country);
    return {
      '@type': 'dpp:PackagingComponent',
      name: comp.componentName,
      materialCode: localized?.material.code ?? comp.materialCode,
      materialName: localized?.material.name ?? comp.materialCode,
      materialFamily: localized?.material.family ?? 'unknown',
      weightGrams: comp.weightGrams,
      recycledContentPercentage: comp.recycledContentPct,
      separable: comp.separable ?? true,
      disposalGuidance: localized
        ? {
            locale: localized.guidance.locale,
            framework: localized.guidance.framework,
            bin: localized.guidance.bin,
            instruction: localized.guidance.instruction,
            municipalNotice: localized.guidance.municipalNotice,
          }
        : undefined,
    };
  });

  const doc: Record<string, unknown> = {
    '@context': {
      '@vocab': 'https://schema.org/',
      dpp: 'https://w3id.org/dpp#',
      gs1: 'https://gs1.org/voc/',
    },
    '@id': canonicalUri,
    '@type': ['Product', 'dpp:DigitalProductPassport'],
    'gs1:gtin': product.gtin14,
    gtin14: product.gtin14,
    ...(gtin13 ? { gtin13 } : {}),
    name: product.productName,
    brand: {
      '@type': 'Brand',
      name: product.brandName,
    },
    ...(product.sku ? { sku: product.sku } : {}),
    ...(product.description ? { description: product.description } : {}),
    ...(product.netWeight ? { weight: product.netWeight } : {}),
    ...(product.originCountry ? { countryOfOrigin: product.originCountry } : {}),
    ...(options.lot ? { 'gs1:hasBatchLotNumber': options.lot } : {}),
    ...(options.serial ? { 'gs1:hasSerialNumber': options.serial } : {}),
    'dpp:ppwrCompliant': product.ppwrCompliant,
    'dpp:decision97129EC': packagingMaterials,
    ...(product.recyclingUrl ? { 'gs1:recyclingInfo': product.recyclingUrl } : {}),
    ...(product.updatedAt ? { dateModified: product.updatedAt } : {}),
  };

  return doc;
}

/**
 * Builds an RFC 9264 / GS1 Digital Link `application/linkset+json` payload.
 */
export function buildGs1Linkset(
  product: ProductPassportRecord,
  options: { baseUrl: string; lot?: string; serial?: string; locales?: SupportedLocale[] }
): Record<string, unknown> {
  const anchor = buildGs1DigitalLink({
    baseUrl: options.baseUrl,
    gtin: product.gtin14,
    lot: options.lot,
    serial: options.serial,
  });
  const locales: SupportedLocale[] = options.locales ?? ['IT', 'FR', 'ES', 'DE', 'EN'];

  const recyclingLinks = locales.map((loc) => ({
    href: `${anchor}?country=${loc}`,
    title: `${product.productName} — Packaging Sorting (${loc})`,
    type: 'text/html',
    hreflang: [loc.toLowerCase()],
  }));

  return {
    linkset: [
      {
        anchor,
        'https://gs1.org/voc/defaultLink': [
          {
            href: anchor,
            title: `${product.brandName} ${product.productName}`,
            type: 'text/html',
          },
        ],
        'https://gs1.org/voc/pip': [
          {
            href: anchor,
            title: 'Product Information & EU Packaging Passport',
            type: 'text/html',
          },
        ],
        'https://gs1.org/voc/dpp': [
          {
            href: `${anchor}?format=jsonld`,
            title: 'Digital Product Passport (JSON-LD)',
            type: 'application/ld+json',
          },
        ],
        'https://gs1.org/voc/recyclingInfo': recyclingLinks,
      },
    ],
  };
}
