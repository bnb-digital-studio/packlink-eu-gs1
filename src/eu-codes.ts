/**
 * EU Decision 97/129/EC Packaging Material Identification Database
 * with localized sorting guidance for IT (CONAI), FR (Triman/Info-Tri),
 * ES (Ley 7/2022), DE (VerpackG), and EN (EU PPWR fallback).
 */

export type SupportedLocale = 'IT' | 'FR' | 'ES' | 'DE' | 'EN';

export type MaterialFamily =
  | 'plastic'
  | 'paper'
  | 'metal'
  | 'wood'
  | 'textile'
  | 'glass'
  | 'composite';

export interface LocalizedDisposal {
  locale: SupportedLocale;
  framework: string;
  bin: string;
  binColor: string;
  instruction: string;
  municipalNotice: string;
}

export interface PackagingMaterialSpec {
  code: string;
  numericCode: string;
  abbreviatedName: string;
  family: MaterialFamily;
  name: string;
  examples: string;
  ppwrRecyclableNote: string;
  disposal: Record<SupportedLocale, Omit<LocalizedDisposal, 'locale'>>;
}

export interface LocalizedPackagingLookup {
  material: PackagingMaterialSpec;
  guidance: LocalizedDisposal;
}

const STREAM_GUIDANCE = {
  plastic: {
    IT: {
      framework: 'CONAI (D.Lgs. 116/2020)',
      bin: 'Raccolta Plastica',
      binColor: '#eab308',
      instruction: 'Svuota e riduci il volume prima di conferire nella raccolta differenziata della plastica.',
      municipalNotice: 'Verifica le disposizioni del tuo Comune.',
    },
    FR: {
      framework: 'Triman / Info-Tri (Loi AGEC)',
      bin: 'Bac de tri (emballages plastiques)',
      binColor: '#eab308',
      instruction: 'Videz sans laver et déposez dans le bac de tri jaune (emballages recyclables).',
      municipalNotice: 'Consigne pouvant varier localement > consignesdetri.fr.',
    },
    ES: {
      framework: 'RD 1055/2022 Envases',
      bin: 'Contenedor Amarillo',
      binColor: '#eab308',
      instruction: 'Vacía el envase y deposítalo en el contenedor amarillo.',
      municipalNotice: 'Consulta la normativa de recogida de tu municipio.',
    },
    DE: {
      framework: 'VerpackG',
      bin: 'Gelber Sack / Gelbe Tonne',
      binColor: '#eab308',
      instruction: 'Restentleert (löffelrein) in den Gelben Sack oder die Gelbe Tonne geben.',
      municipalNotice: 'Lokale Wertstoffhof-Vorgaben beachten.',
    },
    EN: {
      framework: 'EU PPWR (Reg. 2025/40)',
      bin: 'Plastics & Light Packaging Bin',
      binColor: '#eab308',
      instruction: 'Empty contents, flatten if possible, and place in the plastic packaging recycling stream.',
      municipalNotice: 'Check your local municipal collection rules.',
    },
  },
  plasticResidual: {
    IT: {
      framework: 'CONAI (D.Lgs. 116/2020)',
      bin: 'Raccolta Plastica / Indifferenziato (verifica Comune)',
      binColor: '#64748b',
      instruction: 'Verifica se il tuo Comune accetta questo polimero nella plastica; altrimenti conferisci nell’indifferenziato.',
      municipalNotice: 'Verifica le disposizioni del tuo Comune.',
    },
    FR: {
      framework: 'Triman / Info-Tri (Loi AGEC)',
      bin: 'Bac de tri ou Ordures ménagères (selon consigne)',
      binColor: '#64748b',
      instruction: 'Déposez dans le bac de tri si l’extension des consignes s’applique dans votre commune.',
      municipalNotice: 'Consigne pouvant varier localement > consignesdetri.fr.',
    },
    ES: {
      framework: 'RD 1055/2022 Envases',
      bin: 'Contenedor Amarillo',
      binColor: '#eab308',
      instruction: 'Depositar vacío en el contenedor amarillo salvo indicación municipal distinta.',
      municipalNotice: 'Consulta la normativa de recogida de tu municipio.',
    },
    DE: {
      framework: 'VerpackG',
      bin: 'Gelber Sack / Gelbe Tonne',
      binColor: '#eab308',
      instruction: 'Restentleert als Verkaufsverpackung in die Gelbe Tonne / den Gelben Sack geben.',
      municipalNotice: 'Lokale Wertstoffhof-Vorgaben beachten.',
    },
    EN: {
      framework: 'EU PPWR (Reg. 2025/40)',
      bin: 'Plastic Recycling / Residual (check local rules)',
      binColor: '#64748b',
      instruction: 'Check whether local sorting accepts PVC/other polymers in light packaging or residual waste.',
      municipalNotice: 'Check your local municipal collection rules.',
    },
  },
  paper: {
    IT: {
      framework: 'CONAI (D.Lgs. 116/2020)',
      bin: 'Raccolta Carta e Cartone',
      binColor: '#2563eb',
      instruction: 'Appiattisci scatole e imballaggi puliti e conferisci nella raccolta carta e cartone.',
      municipalNotice: 'Verifica le disposizioni del tuo Comune.',
    },
    FR: {
      framework: 'Triman / Info-Tri (Loi AGEC)',
      bin: 'Bac de tri (papiers et cartons)',
      binColor: '#2563eb',
      instruction: 'Pliez les cartons propres et déposez-les dans le bac de tri papier/carton.',
      municipalNotice: 'Consigne pouvant varier localement > consignesdetri.fr.',
    },
    ES: {
      framework: 'RD 1055/2022 Envases',
      bin: 'Contenedor Azul',
      binColor: '#2563eb',
      instruction: 'Pliega el cartón limpio y deposítalo en el contenedor azul.',
      municipalNotice: 'Consulta la normativa de recogida de tu municipio.',
    },
    DE: {
      framework: 'VerpackG',
      bin: 'Altpapier / Blaue Tonne',
      binColor: '#2563eb',
      instruction: 'Flachgefaltet und trocken in die Papiertonne (Altpapier) geben.',
      municipalNotice: 'Lokale Wertstoffhof-Vorgaben beachten.',
    },
    EN: {
      framework: 'EU PPWR (Reg. 2025/40)',
      bin: 'Paper & Cardboard Bin',
      binColor: '#2563eb',
      instruction: 'Flatten clean paper or cardboard packaging and recycle in the paper stream.',
      municipalNotice: 'Check your local municipal collection rules.',
    },
  },
  metal: {
    IT: {
      framework: 'CONAI (D.Lgs. 116/2020)',
      bin: 'Raccolta Metalli / Multimateriale',
      binColor: '#0284c7',
      instruction: 'Svuota completamente e conferisci nella raccolta metalli o multimateriale leggero.',
      municipalNotice: 'Verifica le disposizioni del tuo Comune.',
    },
    FR: {
      framework: 'Triman / Info-Tri (Loi AGEC)',
      bin: 'Bac de tri (emballages métalliques)',
      binColor: '#eab308',
      instruction: 'Videz l’emballage métallique et déposez-le dans le bac de tri.',
      municipalNotice: 'Consigne pouvant varier localement > consignesdetri.fr.',
    },
    ES: {
      framework: 'RD 1055/2022 Envases',
      bin: 'Contenedor Amarillo',
      binColor: '#eab308',
      instruction: 'Vacía el envase metálico y deposítalo en el contenedor amarillo.',
      municipalNotice: 'Consulta la normativa de recogida de tu municipio.',
    },
    DE: {
      framework: 'VerpackG',
      bin: 'Gelber Sack / Gelbe Tonne',
      binColor: '#eab308',
      instruction: 'Restentleert in die Gelbe Tonne / den Gelben Sack (Pfanddosen über Rückgabeautomat).',
      municipalNotice: 'Lokale Wertstoffhof-Vorgaben beachten.',
    },
    EN: {
      framework: 'EU PPWR (Reg. 2025/40)',
      bin: 'Metals / Light Packaging Bin',
      binColor: '#0284c7',
      instruction: 'Empty and place metal packaging in your local metals or light packaging recycling bin.',
      municipalNotice: 'Check your local municipal collection rules.',
    },
  },
  glass: {
    IT: {
      framework: 'CONAI (D.Lgs. 116/2020)',
      bin: 'Campana / Raccolta Vetro',
      binColor: '#16a34a',
      instruction: 'Svuota e togli il tappo; conferisci bottiglie e vasetti nella raccolta vetro.',
      municipalNotice: 'Verifica le disposizioni del tuo Comune.',
    },
    FR: {
      framework: 'Triman / Info-Tri (Loi AGEC)',
      bin: 'Conteneur à verre',
      binColor: '#16a34a',
      instruction: 'Videz sans laver et déposez dans le conteneur à verre (bouchons dans le bac de tri).',
      municipalNotice: 'Consigne pouvant varier localement > consignesdetri.fr.',
    },
    ES: {
      framework: 'RD 1055/2022 Envases',
      bin: 'Contenedor Verde (Iglú)',
      binColor: '#16a34a',
      instruction: 'Retira la tapa y deposita el vidrio en el contenedor verde.',
      municipalNotice: 'Consulta la normativa de recogida de tu municipio.',
    },
    DE: {
      framework: 'VerpackG',
      bin: 'Altglascontainer (nach Farben sortiert)',
      binColor: '#16a34a',
      instruction: 'Restentleert nach Farben (Weiß-, Grün-, Braunglas) in den Altglascontainer werfen.',
      municipalNotice: 'Einwurfzeiten und lokale Hinweise beachten.',
    },
    EN: {
      framework: 'EU PPWR (Reg. 2025/40)',
      bin: 'Glass Bottle Bank',
      binColor: '#16a34a',
      instruction: 'Empty and remove lids/caps before placing glass bottles or jars in the glass bank.',
      municipalNotice: 'Check your local municipal collection rules.',
    },
  },
  wood: {
    IT: {
      framework: 'CONAI (D.Lgs. 116/2020)',
      bin: 'Raccolta Legno / Ecocentro (sughero dedicata)',
      binColor: '#92400e',
      instruction: 'Conferisci gli imballaggi in legno presso l’isola ecologica o la raccolta dedicata.',
      municipalNotice: 'Verifica le disposizioni del tuo Comune.',
    },
    FR: {
      framework: 'Triman / Info-Tri (Loi AGEC)',
      bin: 'Déchèterie ou collecte dédiée',
      binColor: '#92400e',
      instruction: 'Déposez les emballages en bois en déchèterie ou point de collecte spécialisé.',
      municipalNotice: 'Consigne pouvant varier localement > consignesdetri.fr.',
    },
    ES: {
      framework: 'RD 1055/2022 Envases',
      bin: 'Punto Limpio / Contenedor Resto (pequeños)',
      binColor: '#92400e',
      instruction: 'Deposita cajas de madera en el Punto Limpio o fracción municipal indicada.',
      municipalNotice: 'Consulta la normativa de recogida de tu municipio.',
    },
    DE: {
      framework: 'VerpackG',
      bin: 'Wertstoffhof (Altholz) / Restmüll (Kleinteile)',
      binColor: '#92400e',
      instruction: 'Größere Holzverpackungen am Wertstoffhof abgeben; Korken in Korksammlung.',
      municipalNotice: 'Lokale Wertstoffhof-Vorgaben beachten.',
    },
    EN: {
      framework: 'EU PPWR (Reg. 2025/40)',
      bin: 'Wood Recycling / Civic Amenity Site',
      binColor: '#92400e',
      instruction: 'Reuse or drop off wooden crates and pallets at a municipal recycling center.',
      municipalNotice: 'Check your local municipal collection rules.',
    },
  },
  textile: {
    IT: {
      framework: 'CONAI (D.Lgs. 116/2020)',
      bin: 'Raccolta Tessili / Indifferenziato (verifica Comune)',
      binColor: '#7c3aed',
      instruction: 'Verifica se il tessuto pulito è conferibile nella raccolta tessili o nell’indifferenziato.',
      municipalNotice: 'Verifica le disposizioni del tuo Comune.',
    },
    FR: {
      framework: 'Triman / Info-Tri (Loi AGEC)',
      bin: 'Point d’apport textile ou ordures ménagères',
      binColor: '#7c3aed',
      instruction: 'Déposez les sacs textiles propres en point de collecte ou selon consigne locale.',
      municipalNotice: 'Consigne pouvant varier localement > consignesdetri.fr.',
    },
    ES: {
      framework: 'RD 1055/2022 Envases',
      bin: 'Contenedor Textil / Resto',
      binColor: '#7c3aed',
      instruction: 'Deposita en punto de recogida textil si está limpio o en fracción resto.',
      municipalNotice: 'Consulta la normativa de recogida de tu municipio.',
    },
    DE: {
      framework: 'VerpackG',
      bin: 'Alttextil-Sammlung / Restmüll',
      binColor: '#7c3aed',
      instruction: 'Saubere Textilverpackungen über Alttextilsammlung oder Restmüll entsorgen.',
      municipalNotice: 'Lokale Vorgaben beachten.',
    },
    EN: {
      framework: 'EU PPWR (Reg. 2025/40)',
      bin: 'Textile Collection / Residual',
      binColor: '#7c3aed',
      instruction: 'Reuse textile bags or place in local textile recovery where accepted.',
      municipalNotice: 'Check your local municipal collection rules.',
    },
  },
  compositeBeverageCarton: {
    IT: {
      framework: 'CONAI (D.Lgs. 116/2020)',
      bin: 'Raccolta Carta / Cartoni per bevande (verifica Comune)',
      binColor: '#0ea5e9',
      instruction: 'Svuota, schiaccia e verifica se il tuo Comune raccoglie i poliaccoppiati nella carta o nella plastica.',
      municipalNotice: 'Verifica le disposizioni del tuo Comune.',
    },
    FR: {
      framework: 'Triman / Info-Tri (Loi AGEC)',
      bin: 'Bac de tri (briques alimentaires)',
      binColor: '#eab308',
      instruction: 'Videz la brique alimentaire et déposez-la dans le bac de tri jaune avec son bouchon.',
      municipalNotice: 'Consigne pouvant varier localement > consignesdetri.fr.',
    },
    ES: {
      framework: 'RD 1055/2022 Envases',
      bin: 'Contenedor Amarillo (briks)',
      binColor: '#eab308',
      instruction: 'Escurre y pliega el brik y deposítalo en el contenedor amarillo.',
      municipalNotice: 'Consulta la normativa de recogida de tu municipio.',
    },
    DE: {
      framework: 'VerpackG',
      bin: 'Gelber Sack / Gelbe Tonne',
      binColor: '#eab308',
      instruction: 'Getränkekartons restentleert und flachgedrückt in die Gelbe Tonne / den Gelben Sack geben.',
      municipalNotice: 'Lokale Wertstoffhof-Vorgaben beachten.',
    },
    EN: {
      framework: 'EU PPWR (Reg. 2025/40)',
      bin: 'Carton / Light Packaging Stream',
      binColor: '#0ea5e9',
      instruction: 'Empty and flatten beverage cartons; place in local carton or light packaging recycling.',
      municipalNotice: 'Check your local municipal collection rules.',
    },
  },
  compositeMixed: {
    IT: {
      framework: 'CONAI (D.Lgs. 116/2020)',
      bin: 'Indifferenziato (o Carta/Plastica se >80% prevalente)',
      binColor: '#64748b',
      instruction: 'Verifica i componenti separabili; se non separabile, segui la raccolta indicata dal Comune.',
      municipalNotice: 'Verifica le disposizioni del tuo Comune.',
    },
    FR: {
      framework: 'Triman / Info-Tri (Loi AGEC)',
      bin: 'Bac de tri ou Ordures ménagères (selon matériau majoritaire)',
      binColor: '#64748b',
      instruction: 'Séparez les éléments si possible et suivez la consigne locale pour les emballages composites.',
      municipalNotice: 'Consigne pouvant varier localement > consignesdetri.fr.',
    },
    ES: {
      framework: 'RD 1055/2022 Envases',
      bin: 'Contenedor según material predominante / Amarillo',
      binColor: '#64748b',
      instruction: 'Separa los componentes si es posible; consulta el contenedor adecuado en tu municipio.',
      municipalNotice: 'Consulta la normativa de recogida de tu municipio.',
    },
    DE: {
      framework: 'VerpackG',
      bin: 'Gelber Sack / Gelbe Tonne (Verbundverpackung)',
      binColor: '#eab308',
      instruction: 'Verbundverpackungen restentleert in die Gelbe Tonne / den Gelben Sack geben.',
      municipalNotice: 'Lokale Wertstoffhof-Vorgaben beachten.',
    },
    EN: {
      framework: 'EU PPWR (Reg. 2025/40)',
      bin: 'Composite Packaging / Local Sorting',
      binColor: '#64748b',
      instruction: 'Separate layers where possible; dispose according to local composite packaging rules.',
      municipalNotice: 'Check your local municipal collection rules.',
    },
  },
} as const;

export const EU_PACKAGING_CODES: readonly PackagingMaterialSpec[] = [
  {
    code: 'PET 01',
    numericCode: '01',
    abbreviatedName: 'PET',
    family: 'plastic',
    name: 'Polyethylene Terephthalate',
    examples: 'Beverage bottles, thermoformed trays, cosmetic flasks',
    ppwrRecyclableNote: 'High recyclability grade; targeted for mandatory recycled content under EU PPWR.',
    disposal: STREAM_GUIDANCE.plastic,
  },
  {
    code: 'HDPE 02',
    numericCode: '02',
    abbreviatedName: 'HDPE',
    family: 'plastic',
    name: 'High-Density Polyethylene',
    examples: 'Detergent bottles, milk jugs, rigid caps, industrial drums',
    ppwrRecyclableNote: 'Widely recycled rigid polyolefin stream across EU EPR schemes.',
    disposal: STREAM_GUIDANCE.plastic,
  },
  {
    code: 'PVC 03',
    numericCode: '03',
    abbreviatedName: 'PVC',
    family: 'plastic',
    name: 'Polyvinyl Chloride',
    examples: 'Blister packs, shrink sleeves, rigid pharmaceutical films',
    ppwrRecyclableNote: 'Restricted/low recyclability under PPWR Design-for-Recycling; phase-out recommended.',
    disposal: STREAM_GUIDANCE.plasticResidual,
  },
  {
    code: 'LDPE 04',
    numericCode: '04',
    abbreviatedName: 'LDPE',
    family: 'plastic',
    name: 'Low-Density Polyethylene',
    examples: 'Flexible films, pouches, mailer bags, squeeze tubes',
    ppwrRecyclableNote: 'Recyclable in flexible polyolefin streams where sorted.',
    disposal: STREAM_GUIDANCE.plastic,
  },
  {
    code: 'PP 05',
    numericCode: '05',
    abbreviatedName: 'PP',
    family: 'plastic',
    name: 'Polypropylene',
    examples: 'Yogurt tubs, bottle caps, microwavable trays, woven sacks',
    ppwrRecyclableNote: 'High-value polyolefin stream; keep caps attached or sort with rigid plastics.',
    disposal: STREAM_GUIDANCE.plastic,
  },
  {
    code: 'PS 06',
    numericCode: '06',
    abbreviatedName: 'PS',
    family: 'plastic',
    name: 'Polystyrene',
    examples: 'Dairy cups, protective EPS foam inserts, rigid trays',
    ppwrRecyclableNote: 'Limited mechanical recycling; verify local EPS/PS acceptance.',
    disposal: STREAM_GUIDANCE.plasticResidual,
  },
  {
    code: 'O 07',
    numericCode: '07',
    abbreviatedName: 'O',
    family: 'plastic',
    name: 'Other Plastics (Multi-resin / Bio-polymers / PC / ABS)',
    examples: 'Multilayer pouches, PLA bioplastics, polycarbonate containers',
    ppwrRecyclableNote: 'Requires clear polymer specification for PPWR Design-for-Recycling compliance.',
    disposal: STREAM_GUIDANCE.plasticResidual,
  },
  {
    code: 'PAP 20',
    numericCode: '20',
    abbreviatedName: 'PAP',
    family: 'paper',
    name: 'Corrugated Fibreboard',
    examples: 'Shipping cartons, e-commerce boxes, corrugated dividers',
    ppwrRecyclableNote: 'Grade A recyclability; separate plastic tape if excessive.',
    disposal: STREAM_GUIDANCE.paper,
  },
  {
    code: 'PAP 21',
    numericCode: '21',
    abbreviatedName: 'PAP',
    family: 'paper',
    name: 'Non-Corrugated Fibreboard (Paperboard)',
    examples: 'Folding boxes, cereal cartons, sleeves, blister backing cards',
    ppwrRecyclableNote: 'Grade A recyclability in EU paper mills.',
    disposal: STREAM_GUIDANCE.paper,
  },
  {
    code: 'PAP 22',
    numericCode: '22',
    abbreviatedName: 'PAP',
    family: 'paper',
    name: 'Paper',
    examples: 'Kraft paper bags, wrapping paper, paper labels, inserts',
    ppwrRecyclableNote: 'Grade A recyclability when free of heavy lamination.',
    disposal: STREAM_GUIDANCE.paper,
  },
  {
    code: 'FE 40',
    numericCode: '40',
    abbreviatedName: 'FE',
    family: 'metal',
    name: 'Steel (Ferrous Metal)',
    examples: 'Food tin cans, metal jar lids, aerosol cans, steel drums',
    ppwrRecyclableNote: 'Permanently recyclable ferrous stream via magnetic separation.',
    disposal: STREAM_GUIDANCE.metal,
  },
  {
    code: 'ALU 41',
    numericCode: '41',
    abbreviatedName: 'ALU',
    family: 'metal',
    name: 'Aluminium',
    examples: 'Beverage cans, foil trays, tubes, aluminium blisters & caps',
    ppwrRecyclableNote: 'Permanently recyclable non-ferrous metal stream.',
    disposal: STREAM_GUIDANCE.metal,
  },
  {
    code: 'FOR 50',
    numericCode: '50',
    abbreviatedName: 'FOR',
    family: 'wood',
    name: 'Wood',
    examples: 'Pallets, wine crates, fruit boxes, wooden stoppers',
    ppwrRecyclableNote: 'Prioritize reuse and repair under PPWR packaging hierarchy.',
    disposal: STREAM_GUIDANCE.wood,
  },
  {
    code: 'FOR 51',
    numericCode: '51',
    abbreviatedName: 'FOR',
    family: 'wood',
    name: 'Cork',
    examples: 'Natural wine corks, bottle stoppers',
    ppwrRecyclableNote: 'Biodegradable and recyclable in dedicated cork recovery schemes.',
    disposal: STREAM_GUIDANCE.wood,
  },
  {
    code: 'TEX 60',
    numericCode: '60',
    abbreviatedName: 'TEX',
    family: 'textile',
    name: 'Cotton',
    examples: 'Cotton dust bags, reusable pouches, textile ties',
    ppwrRecyclableNote: 'Designed for multi-trip reuse under PPWR.',
    disposal: STREAM_GUIDANCE.textile,
  },
  {
    code: 'TEX 61',
    numericCode: '61',
    abbreviatedName: 'TEX',
    family: 'textile',
    name: 'Jute',
    examples: 'Coffee sacks, agricultural bags, natural twine',
    ppwrRecyclableNote: 'Natural bast fibre; reusable and recoverable.',
    disposal: STREAM_GUIDANCE.textile,
  },
  {
    code: 'GL 70',
    numericCode: '70',
    abbreviatedName: 'GL',
    family: 'glass',
    name: 'Colourless (Clear) Glass',
    examples: 'Clear jars, spirit bottles, cosmetic flacons',
    ppwrRecyclableNote: 'Infinitely recyclable cullet; keep free of ceramics/porcelain.',
    disposal: STREAM_GUIDANCE.glass,
  },
  {
    code: 'GL 71',
    numericCode: '71',
    abbreviatedName: 'GL',
    family: 'glass',
    name: 'Green Glass',
    examples: 'Wine bottles, olive oil bottles, mineral water bottles',
    ppwrRecyclableNote: 'Infinitely recyclable cullet in green glass stream.',
    disposal: STREAM_GUIDANCE.glass,
  },
  {
    code: 'GL 72',
    numericCode: '72',
    abbreviatedName: 'GL',
    family: 'glass',
    name: 'Brown (Amber) Glass',
    examples: 'Beer bottles, pharmaceutical bottles, essential oil vials',
    ppwrRecyclableNote: 'Infinitely recyclable cullet in amber glass stream.',
    disposal: STREAM_GUIDANCE.glass,
  },
  {
    code: 'C/PAP 80',
    numericCode: '80',
    abbreviatedName: 'C/PAP',
    family: 'composite',
    name: 'Paper & Cardboard / Miscellaneous Metals',
    examples: 'Spiral paper tubes with metal ends, foil-lined canisters',
    ppwrRecyclableNote: 'Composite packaging; separate metal ends when possible.',
    disposal: STREAM_GUIDANCE.compositeMixed,
  },
  {
    code: 'C/PAP 81',
    numericCode: '81',
    abbreviatedName: 'C/PAP',
    family: 'composite',
    name: 'Paper & Cardboard / Plastic',
    examples: 'Chilled milk cartons, laminated paper pouches, PE-coated cups',
    ppwrRecyclableNote: 'Recyclable in dedicated beverage carton / composite pulping mills.',
    disposal: STREAM_GUIDANCE.compositeBeverageCarton,
  },
  {
    code: 'C/ALU 82',
    numericCode: '82',
    abbreviatedName: 'C/ALU',
    family: 'composite',
    name: 'Paper & Cardboard / Aluminium',
    examples: 'Foil-laminated paper wrappers, butter wraps',
    ppwrRecyclableNote: 'Composite structure; check fibre-to-aluminium ratio (>95% paper for paper stream).',
    disposal: STREAM_GUIDANCE.compositeMixed,
  },
  {
    code: 'C/PAP 84',
    numericCode: '84',
    abbreviatedName: 'C/PAP',
    family: 'composite',
    name: 'Paper & Cardboard / Plastic / Aluminium',
    examples: 'Aseptic UHT beverage cartons (Tetra Pak-style), juice cartons',
    ppwrRecyclableNote: 'Standard EU beverage carton composite; recyclable via hydrapulping.',
    disposal: STREAM_GUIDANCE.compositeBeverageCarton,
  },
  {
    code: 'C/LDPE 90',
    numericCode: '90',
    abbreviatedName: 'C/LDPE',
    family: 'composite',
    name: 'Plastic / Aluminium Composite',
    examples: 'Coffee pouches, snack foils, pharmaceutical ALU/PE blisters',
    ppwrRecyclableNote: 'Low mechanical recyclability; transition to mono-material PP/PE advised under PPWR.',
    disposal: STREAM_GUIDANCE.compositeMixed,
  },
];

const CODE_INDEX = new Map<string, PackagingMaterialSpec>();

function registerKey(key: string, spec: PackagingMaterialSpec): void {
  CODE_INDEX.set(key.toUpperCase().replace(/\s+/g, ''), spec);
}

for (const spec of EU_PACKAGING_CODES) {
  registerKey(spec.code, spec);
  registerKey(spec.numericCode, spec);
  const noLeadingZero = String(Number(spec.numericCode));
  registerKey(`${spec.abbreviatedName}${noLeadingZero}`, spec);
  if (noLeadingZero !== spec.numericCode) {
    registerKey(noLeadingZero, spec);
  }
}

/**
 * Resolves an ISO 3166-1 alpha-2 country code (e.g. from `request.cf.country` or `?country=`)
 * to one of the supported EU localization profiles (`IT`, `FR`, `ES`, `DE`, `EN`).
 */
export function resolveCountryLocale(countryCode?: string | null): SupportedLocale {
  const normalized = (countryCode ?? '').trim().toUpperCase();
  if (normalized === 'IT' || normalized === 'SM' || normalized === 'VA') return 'IT';
  if (normalized === 'FR' || normalized === 'MC') return 'FR';
  if (normalized === 'ES' || normalized === 'AD') return 'ES';
  if (normalized === 'DE' || normalized === 'AT') return 'DE';
  return 'EN';
}

/**
 * Looks up a Decision 97/129/EC packaging material code using flexible normalization
 * (e.g., `"PAP 21"`, `"pap21"`, `"21"`, `"PET 1"`, `"C/PAP 84"`).
 */
export function findPackagingMaterial(code: string): PackagingMaterialSpec | undefined {
  if (typeof code !== 'string') return undefined;
  const key = code.trim().toUpperCase().replace(/\s+/g, '');
  return CODE_INDEX.get(key);
}

/**
 * Returns the packaging material specification and localized CONAI/Triman/PPWR disposal guidance.
 */
export function getLocalizedDisposal(
  code: string,
  countryCode?: string | null
): LocalizedPackagingLookup | undefined {
  const material = findPackagingMaterial(code);
  if (!material) return undefined;
  const locale = resolveCountryLocale(countryCode);
  return {
    material,
    guidance: {
      locale,
      ...material.disposal[locale],
    },
  };
}

/**
 * Lists all Decision 97/129/EC materials, optionally filtered by substring or material family.
 */
export function listPackagingCodes(filter?: string): PackagingMaterialSpec[] {
  if (!filter || filter.trim() === '') {
    return [...EU_PACKAGING_CODES];
  }
  const q = filter.trim().toLowerCase();
  return EU_PACKAGING_CODES.filter(
    (item) =>
      item.code.toLowerCase().includes(q) ||
      item.name.toLowerCase().includes(q) ||
      item.family.toLowerCase().includes(q) ||
      item.examples.toLowerCase().includes(q)
  );
}
