# PackLink EU — GS1 Digital Link, CONAI / Triman / PPWR & Remote MCP Server

Open-source TypeScript core + live **Remote MCP Server** for **EU Packaging Compliance (Decision 97/129/EC, Italy CONAI, France Triman / Info-Tri, EU PPWR Regulation 2025/40)** and **ISO/IEC 18975 GS1 Digital Link** resolution & vector SVG QR generation.

- **Free Browser Validator & Code Lookup:** [https://packlink-eu.pages.dev/](https://packlink-eu.pages.dev/)
- **Live Remote MCP Endpoint (Streamable HTTP / JSON-RPC 2.0):** `https://packlink-eu.nandiaranya18.workers.dev/mcp`
- **Maintained by:** B&B Digital Studio (`support.bnbdigitalstudio@gmail.com`)

---

## Hosted Remote MCP Server (Zero Setup)

Connect Claude, Cursor, Windsurf, or any MCP client directly to the stateless edge endpoint:

```json
{
  "mcpServers": {
    "packlink-eu": {
      "type": "streamable-http",
      "url": "https://packlink-eu.nandiaranya18.workers.dev/mcp"
    }
  }
}
```

### Exposed MCP Tools
1. **`validate_gs1_uri`** — Validates GTIN-8/12/13/14 Mod-10 check digits and parses/builds GS1 Digital Link URIs (`/01/{gtin14}/10/{lot}/21/{serial}`). *(No API key required)*
2. **`lookup_packaging_code`** — Looks up EU Decision 97/129/EC material codes (`PAP 21`, `PET 01`, `LDPE 04`, `ALU 41`, `C/PAP 84`, etc.) with localized disposal guidance for `IT` (CONAI), `FR` (Triman), `ES`, `DE`, and `EN` (PPWR). *(No API key required)*
3. **`generate_gs1_qr_svg`** — Generates deterministic ISO 18004 vector SVG QR codes encoding GS1 Digital Link URIs with optional Decision 97/129/EC badge footers. *(No API key required)*
4. **`upsert_product_passport`** — Creates or updates hosted EU Packaging Passports (`/01/{gtin}`) with geo-routed HTML + `application/ld+json` / `application/linkset+json` negotiation. *(Requires Bearer API key from [packlink-eu.pages.dev](https://packlink-eu.pages.dev/#pricing))*

---

## Run Tests Locally (Node.js 22+)

```bash
npm test
```

Zero runtime npm dependencies.
