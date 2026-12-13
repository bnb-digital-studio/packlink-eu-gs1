import assert from 'node:assert/strict';
import test from 'node:test';
import { handleMcpRequest } from '../src/mcp.ts';

const ctx = {
  baseUrl: 'https://packlink-eu.pages.dev',
};

test('MCP initialize and tools/list return protocol info and 4 tools', async () => {
  const initRes = await handleMcpRequest(
    { jsonrpc: '2.0', id: 1, method: 'initialize', params: {} },
    ctx
  );
  assert.equal(initRes?.id, 1);
  assert.equal((initRes?.result as { serverInfo: { name: string } }).serverInfo.name, 'packlink-eu-mcp');

  const listRes = await handleMcpRequest(
    { jsonrpc: '2.0', id: 2, method: 'tools/list' },
    ctx
  );
  const tools = (listRes?.result as { tools: Array<{ name: string }> }).tools;
  assert.deepEqual(
    tools.map((t) => t.name),
    [
      'validate_gs1_uri',
      'lookup_packaging_code',
      'generate_gs1_qr_svg',
      'upsert_product_passport',
    ]
  );
});

test('MCP tools/call executes validate_gs1_uri, lookup_packaging_code, and generate_gs1_qr_svg', async () => {
  const valRes = await handleMcpRequest(
    {
      jsonrpc: '2.0',
      id: 3,
      method: 'tools/call',
      params: { name: 'validate_gs1_uri', arguments: { uriOrGtin: '4006381333931' } },
    },
    ctx
  );
  const valPayload = JSON.parse(
    (valRes?.result as { content: Array<{ text: string }> }).content[0]!.text
  );
  assert.equal(valPayload.valid, true);
  assert.equal(valPayload.normalizedGtin14, '04006381333931');

  const lookRes = await handleMcpRequest(
    {
      jsonrpc: '2.0',
      id: 4,
      method: 'tools/call',
      params: { name: 'lookup_packaging_code', arguments: { code: 'C/PAP 84', country: 'FR' } },
    },
    ctx
  );
  const lookPayload = JSON.parse(
    (lookRes?.result as { content: Array<{ text: string }> }).content[0]!.text
  );
  assert.equal(lookPayload.code, 'C/PAP 84');
  assert.equal(lookPayload.guidance.locale, 'FR');

  const qrRes = await handleMcpRequest(
    {
      jsonrpc: '2.0',
      id: 5,
      method: 'tools/call',
      params: {
        name: 'generate_gs1_qr_svg',
        arguments: { gtin: '4006381333931', lot: 'L1', badgeLabel: 'PAP 21' },
      },
    },
    ctx
  );
  const qrPayload = JSON.parse(
    (qrRes?.result as { content: Array<{ text: string }> }).content[0]!.text
  );
  assert.equal(qrPayload.digitalLink, 'https://packlink-eu.pages.dev/01/04006381333931/10/L1');
  assert.ok(qrPayload.svg.startsWith('<svg'));
});

test('MCP upsert_product_passport requires authentication callback and unknown methods return -32601', async () => {
  const unauth = await handleMcpRequest(
    {
      jsonrpc: '2.0',
      id: 6,
      method: 'tools/call',
      params: {
        name: 'upsert_product_passport',
        arguments: {
          gtin: '4006381333931',
          brandName: 'Brand',
          productName: 'Item',
          packagingComponents: [{ componentName: 'Box', materialCode: 'PAP 21' }],
        },
      },
    },
    ctx
  );
  assert.equal((unauth?.result as { isError: boolean }).isError, true);

  const missingMethod = await handleMcpRequest(
    { jsonrpc: '2.0', id: 7, method: 'unknown/method' },
    ctx
  );
  assert.equal(missingMethod?.error?.code, -32601);
});
