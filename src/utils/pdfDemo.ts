/**
 * Generates a small, valid, lawful synthetic 3-page PDF in pure TypeScript
 * so users can immediately explore PDF.js rendering, page navigation, zoom,
 * annotations, and page-linked notes without relying on copyrighted fixtures.
 */
function escapePdfText(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function buildPageStream(lines: { text: string; size: number; x: number; y: number; bold?: boolean }[]): string {
  const parts: string[] = [];
  // Subtle light page header rule
  parts.push('0.88 0.90 0.94 RG 1 w 54 715 m 558 715 l S');
  for (const line of lines) {
    const font = line.bold ? '/F2' : '/F1';
    parts.push(`BT ${font} ${line.size} Tf 0.16 0.21 0.29 rg ${line.x} ${line.y} Td (${escapePdfText(line.text)}) Tj ET`);
  }
  return parts.join('\n');
}

export function createSamplePdfBytes(): Uint8Array {
  const pagesContent = [
    buildPageStream([
      { text: 'COURSE READER  |  BIOLOGY (SYNTHETIC SAMPLE)', size: 9, x: 54, y: 742, bold: true },
      { text: 'Cell Membranes and Transport', size: 22, x: 54, y: 678, bold: true },
      { text: '1. Phospholipid Bilayer Structure', size: 14, x: 54, y: 632, bold: true },
      { text: 'The plasma membrane forms a selectively permeable boundary around the cell.', size: 11.5, x: 54, y: 604 },
      { text: 'Its core structure is a phospholipid bilayer with embedded transport proteins.', size: 11.5, x: 54, y: 584 },
      { text: 'Hydrophilic heads face the aqueous environment on both sides, while', size: 11.5, x: 54, y: 564 },
      { text: 'hydrophobic fatty acid tails point inward away from water.', size: 11.5, x: 54, y: 544 },
      { text: '2. Selective Permeability', size: 14, x: 54, y: 500, bold: true },
      { text: 'Small nonpolar molecules such as O2 and CO2 diffuse rapidly across the lipid', size: 11.5, x: 54, y: 472 },
      { text: 'core. Ions and large polar molecules require specialized channel or carrier', size: 11.5, x: 54, y: 452 },
      { text: 'proteins to cross efficiently.', size: 11.5, x: 54, y: 432 },
      { text: 'Key terms: Diffusion  -  Osmosis  -  Facilitated transport  -  Gradient', size: 10.5, x: 54, y: 380, bold: true },
      { text: 'Use the annotation tools above to highlight definitions and sketch diagrams.', size: 10, x: 54, y: 340 },
    ]),
    buildPageStream([
      { text: 'COURSE READER  |  BIOLOGY (SYNTHETIC SAMPLE)', size: 9, x: 54, y: 742, bold: true },
      { text: 'Passive Transport Mechanisms', size: 22, x: 54, y: 678, bold: true },
      { text: 'No Cellular Energy (ATP) Required', size: 13, x: 54, y: 638, bold: true },
      { text: 'Passive transport moves solutes down their concentration gradient, from', size: 11.5, x: 54, y: 606 },
      { text: 'regions of higher concentration to regions of lower concentration until', size: 11.5, x: 54, y: 586 },
      { text: 'dynamic equilibrium is reached.', size: 11.5, x: 54, y: 566 },
      { text: 'Simple Diffusion', size: 13.5, x: 54, y: 520, bold: true },
      { text: 'Net movement directly through the bilayer without protein assistance.', size: 11.5, x: 54, y: 494 },
      { text: 'Facilitated Diffusion', size: 13.5, x: 54, y: 452, bold: true },
      { text: 'Movement assisted by transmembrane channels or conformational carriers.', size: 11.5, x: 54, y: 426 },
      { text: 'Page 2 of 3  -  Try linking notes on the left canvas to this page.', size: 10, x: 54, y: 340 },
    ]),
    buildPageStream([
      { text: 'COURSE READER  |  BIOLOGY (SYNTHETIC SAMPLE)', size: 9, x: 54, y: 742, bold: true },
      { text: 'Active Transport & Summary', size: 22, x: 54, y: 678, bold: true },
      { text: 'Moving Against a Concentration Gradient', size: 13, x: 54, y: 638, bold: true },
      { text: 'Active transport requires metabolic energy (typically ATP) to pump solutes', size: 11.5, x: 54, y: 606 },
      { text: 'against their electrochemical gradient. A classic example is the Na+/K+ pump,', size: 11.5, x: 54, y: 586 },
      { text: 'which maintains membrane potential in animal cells.', size: 11.5, x: 54, y: 566 },
      { text: 'Study Review Checklist', size: 13.5, x: 54, y: 516, bold: true },
      { text: '[ ] Compare passive diffusion and facilitated diffusion', size: 11.5, x: 54, y: 488 },
      { text: '[ ] Sketch hydrophilic heads vs. hydrophobic tails in the notes canvas', size: 11.5, x: 54, y: 464 },
      { text: '[ ] Summarize why active transport depends on ATP hydrolysis', size: 11.5, x: 54, y: 440 },
      { text: 'Page 3 of 3  -  End of synthetic sample document.', size: 10, x: 54, y: 340 },
    ]),
  ];

  // Build PDF objects manually with exact byte offsets
  const objects: string[] = [];
  const addObj = (body: string) => {
    objects.push(body);
    return objects.length;
  };

  // 1: Catalog, 2: Pages (placeholder updated later), 3: Font F1, 4: Font F2
  addObj('<< /Type /Catalog /Pages 2 0 R >>');
  addObj('<< /Type /Pages /Kids [] /Count 0 >>');
  addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');

  const pageIds: number[] = [];
  for (const stream of pagesContent) {
    const contentId = addObj(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
    const pageId = addObj(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>`
    );
    pageIds.push(pageId);
  }

  objects[1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (let i = 0; i < objects.length; i++) {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return new TextEncoder().encode(pdf);
}
