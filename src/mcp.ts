/**
 * Stateless JSON-RPC 2.0 Remote MCP Server Handler for PackLink EU.
 * Supports `initialize`, `tools/list`, and `tools/call` for:
 * - `validate_gs1_uri`
 * - `lookup_packaging_code`
 * - `generate_gs1_qr_svg`
 * - `upsert_product_passport`
 */

import { getLocalizedDisposal, listPackagingCodes } from './eu-codes.ts';
import { buildGs1DigitalLink, parseGs1DigitalLink, validateGtin } from './gs1.ts';
import type { PackagingComponentInput, ProductPassportRecord } from './jsonld.ts';
import { renderQrSvg, type QrEccLevel } from './qr.ts';

export interface JsonRpcRequest {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: Record<string, unknown>;
}

export interface JsonRpcResponse {
  jsonrpc: '2.0';
  id: string | number | null;
  result?: unknown;
  error?: {
    code: number;
    message: string;
    data?: unknown;
  };
}

export interface UpsertPassportInput {
  gtin: string;
  brandName: string;
  productName: string;
  sku?: string;
  description?: string;
  netWeight?: string;
  originCountry?: string;
  packagingComponents: PackagingComponentInput[];
  recyclingUrl?: string;
  ppwrCompliant?: boolean;
}

export interface McpHandlerContext {
  baseUrl: string;
  upsertPassport?: (input: UpsertPassportInput) => Promise<ProductPassportRecord>;
}

const MCP_TOOLS = [
  {
    name: 'validate_gs1_uri',
    description:
      'Validates a GTIN-8/12/13/14 (Mod-10 check digit) or full GS1 Digital Link URI (/01/{gtin}/10/{lot}/21/{serial}) and normalizes to GTIN-14.',
    inputSchema: {
      type: 'object',
      properties: {
        uriOrGtin: {
          type: 'string',
          description: 'Raw GTIN (8/12/13/14 digits) or GS1 Digital Link URI/path.',
        },
      },
      required: ['uriOrGtin'],
    },
  },
  {
    name: 'lookup_packaging_code',
    description:
      'Looks up an EU Decision 97/129/EC packaging material code (e.g. PAP 21, PET 01, LDPE 04, ALU 41, C/PAP 84) with localized CONAI (IT), Triman (FR), ES, DE, or EN PPWR disposal guidance.',
    inputSchema: {
      type: 'object',
      properties: {
        code: {
          type: 'string',
          description: 'Decision 97/129/EC code (e.g. "PAP 21", "PET 01", "C/PAP 84") or "ALL" to list.',
        },
        country: {
          type: 'string',
          description: 'ISO 3166-1 alpha-2 country code: IT, FR, ES, DE, or EN (default EN).',
        },
      },
      required: ['code'],
    },
  },
  {
    name: 'generate_gs1_qr_svg',
    description:
      'Generates a deterministic, print-ready vector SVG QR Code for a GS1 Digital Link URI with an optional Decision 97/129/EC badge footer.',
    inputSchema: {
      type: 'object',
      properties: {
        gtin: { type: 'string', description: 'GTIN-8/12/13/14.' },
        lot: { type: 'string', description: 'Optional GS1 AI 10 batch/lot number.' },
        serial: { type: 'string', description: 'Optional GS1 AI 21 serial number.' },
        badgeLabel: {
          type: 'string',
          description: 'Optional Decision 97/129/EC badge label printed below QR (e.g. "PAP 21 · CONAI").',
        },
        ecc: {
          type: 'string',
          enum: ['L', 'M', 'Q', 'H'],
          description: 'QR error correction level (default M).',
        },
        baseUrl: {
          type: 'string',
          description: 'Optional custom GS1 Digital Link resolver domain.',
        },
      },
      required: ['gtin'],
    },
  },
  {
    name: 'upsert_product_passport',
    description:
      'Creates or updates a product EU Packaging & Digital Product Passport in PackLink EU (requires Bearer API key authentication).',
    inputSchema: {
      type: 'object',
      properties: {
        gtin: { type: 'string', description: 'GTIN-8/12/13/14.' },
        brandName: { type: 'string', description: 'Brand or manufacturer name.' },
        productName: { type: 'string', description: 'Product name.' },
        sku: { type: 'string', description: 'Optional internal SKU.' },
        description: { type: 'string', description: 'Optional product description.' },
        netWeight: { type: 'string', description: 'Optional net weight (e.g. "500 g").' },
        originCountry: { type: 'string', description: 'Optional ISO country of origin.' },
        ppwrCompliant: { type: 'boolean', description: 'PPWR compliance status (default true).' },
        packagingComponents: {
          type: 'array',
          description: 'List of packaging components with Decision 97/129/EC material codes.',
          items: {
            type: 'object',
            properties: {
              componentName: { type: 'string' },
              materialCode: { type: 'string' },
              weightGrams: { type: 'number' },
              recycledContentPct: { type: 'number' },
              separable: { type: 'boolean' },
            },
            required: ['componentName', 'materialCode'],
          },
        },
      },
      required: ['gtin', 'brandName', 'productName', 'packagingComponents'],
    },
  },
] as const;

function jsonRpcError(
  id: string | number | null,
  code: number,
  message: string,
  data?: unknown
): JsonRpcResponse {
  return {
    jsonrpc: '2.0',
    id,
    error: data !== undefined ? { code, message, data } : { code, message },
  };
}

function toolResult(payload: unknown, isError = false) {
  return {
    content: [
      {
        type: 'text',
        text: typeof payload === 'string' ? payload : JSON.stringify(payload, null, 2),
      },
    ],
    ...(isError ? { isError: true } : {}),
  };
}

async function handleToolCall(
  name: string,
  args: Record<string, unknown>,
  ctx: McpHandlerContext
) {
  switch (name) {
    case 'validate_gs1_uri': {
      const raw = typeof args.uriOrGtin === 'string' ? args.uriOrGtin.trim() : '';
      if (!raw) {
        return toolResult({ valid: false, error: 'Missing required parameter "uriOrGtin".' }, true);
      }
      if (/^[\d\s-]+$/.test(raw)) {
        const res = validateGtin(raw);
        return toolResult(
          {
            mode: 'gtin',
            ...res,
            ...(res.valid && res.normalizedGtin14
              ? { digitalLink: buildGs1DigitalLink({ baseUrl: ctx.baseUrl, gtin: res.normalizedGtin14 }) }
              : {}),
          },
          !res.valid
        );
      }
      const parsed = parseGs1DigitalLink(raw);
      return toolResult({ mode: 'gs1_digital_link', ...parsed }, !parsed.valid);
    }

    case 'lookup_packaging_code': {
      const code = typeof args.code === 'string' ? args.code.trim() : '';
      const country = typeof args.country === 'string' ? args.country : 'EN';
      if (!code) {
        return toolResult({ error: 'Missing required parameter "code".' }, true);
      }
      if (code.toUpperCase() === 'ALL') {
        const items = listPackagingCodes().map((m) => ({
          code: m.code,
          family: m.family,
          name: m.name,
          examples: m.examples,
        }));
        return toolResult({ count: items.length, materials: items });
      }
      const found = getLocalizedDisposal(code, country);
      if (!found) {
        return toolResult(
          { error: `Unknown Decision 97/129/EC packaging code "${code}".` },
          true
        );
      }
      return toolResult({
        code: found.material.code,
        numericCode: found.material.numericCode,
        family: found.material.family,
        name: found.material.name,
        examples: found.material.examples,
        ppwrRecyclableNote: found.material.ppwrRecyclableNote,
        guidance: found.guidance,
      });
    }

    case 'generate_gs1_qr_svg': {
      const gtin = typeof args.gtin === 'string' ? args.gtin : '';
      const lot = typeof args.lot === 'string' ? args.lot : undefined;
      const serial = typeof args.serial === 'string' ? args.serial : undefined;
      const badgeLabel = typeof args.badgeLabel === 'string' ? args.badgeLabel : undefined;
      const baseUrl = typeof args.baseUrl === 'string' && args.baseUrl ? args.baseUrl : ctx.baseUrl;
      const eccRaw = typeof args.ecc === 'string' ? args.ecc.toUpperCase() : 'M';
      const ecc: QrEccLevel =
        eccRaw === 'L' || eccRaw === 'M' || eccRaw === 'Q' || eccRaw === 'H' ? eccRaw : 'M';

      try {
        const uri = buildGs1DigitalLink({ baseUrl, gtin, lot, serial });
        const svg = renderQrSvg(uri, {
          ecc,
          badgeLabel,
          captionLabel: `GTIN ${validateGtin(gtin).normalizedGtin14 ?? gtin}`,
        });
        return toolResult({ digitalLink: uri, ecc, svg });
      } catch (err) {
        return toolResult(
          { error: err instanceof Error ? err.message : 'Failed to generate GS1 QR SVG.' },
          true
        );
      }
    }

    case 'upsert_product_passport': {
      if (!ctx.upsertPassport) {
        return toolResult(
          {
            error:
              'Authentication required. Supply a valid Authorization: Bearer <api_key> header on POST /mcp.',
          },
          true
        );
      }
      try {
        const input: UpsertPassportInput = {
          gtin: String(args.gtin ?? ''),
          brandName: String(args.brandName ?? ''),
          productName: String(args.productName ?? ''),
          sku: typeof args.sku === 'string' ? args.sku : undefined,
          description: typeof args.description === 'string' ? args.description : undefined,
          netWeight: typeof args.netWeight === 'string' ? args.netWeight : undefined,
          originCountry: typeof args.originCountry === 'string' ? args.originCountry : undefined,
          ppwrCompliant: typeof args.ppwrCompliant === 'boolean' ? args.ppwrCompliant : true,
          packagingComponents: Array.isArray(args.packagingComponents)
            ? (args.packagingComponents as PackagingComponentInput[])
            : [],
        };
        const saved = await ctx.upsertPassport(input);
        return toolResult({
          status: 'upserted',
          gtin14: saved.gtin14,
          digitalLink: buildGs1DigitalLink({ baseUrl: ctx.baseUrl, gtin: saved.gtin14 }),
          product: saved,
        });
      } catch (err) {
        return toolResult(
          { error: err instanceof Error ? err.message : 'Failed to upsert product passport.' },
          true
        );
      }
    }

    default:
      return null;
  }
}

/**
 * Processes a single MCP JSON-RPC 2.0 request object and returns a JSON-RPC 2.0 response
 * (or `null` for notifications with no `id`).
 */
export async function handleMcpRequest(
  req: JsonRpcRequest,
  ctx: McpHandlerContext
): Promise<JsonRpcResponse | null> {
  const id = req.id !== undefined ? req.id : null;

  if (req.jsonrpc !== '2.0' || typeof req.method !== 'string' || req.method.trim() === '') {
    return jsonRpcError(id, -32600, 'Invalid JSON-RPC 2.0 Request.');
  }

  const method = req.method.trim();

  if (method === 'notifications/initialized') {
    return req.id === undefined ? null : { jsonrpc: '2.0', id, result: {} };
  }

  if (method === 'ping') {
    return { jsonrpc: '2.0', id, result: {} };
  }

  if (method === 'initialize') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: '2025-03-26',
        capabilities: {
          tools: { listChanged: false },
        },
        serverInfo: {
          name: 'packlink-eu-mcp',
          version: '1.0.0',
        },
      },
    };
  }

  if (method === 'tools/list') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        tools: MCP_TOOLS,
      },
    };
  }

  if (method === 'tools/call') {
    const params = req.params ?? {};
    const toolName = typeof params.name === 'string' ? params.name : '';
    const args =
      params.arguments && typeof params.arguments === 'object' && !Array.isArray(params.arguments)
        ? (params.arguments as Record<string, unknown>)
        : {};

    if (!toolName) {
      return jsonRpcError(id, -32602, 'Invalid params: "name" is required for tools/call.');
    }

    const result = await handleToolCall(toolName, args, ctx);
    if (!result) {
      return jsonRpcError(id, -32602, `Unknown MCP tool: "${toolName}".`);
    }

    return {
      jsonrpc: '2.0',
      id,
      result,
    };
  }

  return jsonRpcError(id, -32601, `Method not found: "${method}".`);
}
