// Standalone PDF export for both the local server and GitHub Pages.
// The PDF contains a native URI annotation, so its link survives PDF viewers.
(function (root) {
  'use strict';
  const LIVE_URL = 'https://traffictech94.github.io/TTG-FieldWorks/index.html';
  const encoder = new TextEncoder();
  const bytes = text => encoder.encode(text);
  const join = parts => {
    const result = new Uint8Array(parts.reduce((n, part) => n + part.length, 0));
    let offset = 0;
    parts.forEach(part => { result.set(part, offset); offset += part.length; });
    return result;
  };
  const pdfString = value => String(value).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');

  function buildPdf(pages) {
    const objects = [null];
    const add = data => { objects.push(typeof data === 'string' ? bytes(data) : data); return objects.length - 1; };
    const catalog = add('');
    const pageTree = add('');
    const font = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
    const bold = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');
    const pageIds = [];
    for (const [pageIndex, page] of pages.entries()) {
      const image = add(join([bytes('<< /Type /XObject /Subtype /Image /Width ' + page.width +
        ' /Height ' + page.height + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' +
        page.jpeg.length + ' >>\nstream\n'), page.jpeg, bytes('\nendstream')]));
      const commands = 'q 595 0 0 842 0 0 cm /Photo Do Q\n' +
        'q 1 0.97 0.77 rg 0.50 0.42 0.04 RG 1.2 w 28 28 539 46 re B Q\n' +
        'q 1 0.84 0 rg 0.35 0.29 0.04 RG 1.2 w 37 46 m 37 51 l 42 53 l 46 53 l 46 59 l 49 61 l 51 58 l 52 54 l 63 54 l 65 52 l 64 49 l 55 49 l 58 46 l 56 41 l 51 39 l 44 40 l 40 43 l h B Q\n' +
        '0.13 0.22 0.17 rg BT /FB 13 Tf 74 57 Td (Open the live Field Works gallery) Tj ET\n' +
        '0.08 0.30 0.55 rg BT /F1 10 Tf 74 40 Td (' + pdfString(LIVE_URL) + ') Tj ET\n' +
        '0.30 0.35 0.32 rg BT /F1 8 Tf 36 13 Td (Tap or click the link above to view field updates.) Tj ET\n' +
        'BT /F1 8 Tf 505 13 Td (Page ' + (pageIndex + 1) + ' / ' + pages.length + ') Tj ET\n';
      const stream = add(join([bytes('<< /Length ' + bytes(commands).length + ' >>\nstream\n'),
        bytes(commands), bytes('endstream')]));
      const link = add('<< /Type /Annot /Subtype /Link /Rect [28 28 567 74] /Border [0 0 0] ' +
        '/A << /S /URI /URI (' + pdfString(LIVE_URL) + ') >> >>');
      pageIds.push(add('<< /Type /Page /Parent ' + pageTree + ' 0 R /MediaBox [0 0 595 842] ' +
        '/Resources << /XObject << /Photo ' + image + ' 0 R >> /Font << /F1 ' + font +
        ' 0 R /FB ' + bold + ' 0 R >> >> /Contents ' + stream + ' 0 R /Annots [' + link + ' 0 R] >>'));
    }
    objects[catalog] = bytes('<< /Type /Catalog /Pages ' + pageTree + ' 0 R >>');
    objects[pageTree] = bytes('<< /Type /Pages /Count ' + pageIds.length + ' /Kids [' +
      pageIds.map(id => id + ' 0 R').join(' ') + '] >>');
    const chunks = [bytes('%PDF-1.4\n')], offsets = [0];
    let length = chunks[0].length;
    for (let i = 1; i < objects.length; i++) {
      offsets[i] = length;
      const chunk = join([bytes(i + ' 0 obj\n'), objects[i], bytes('\nendobj\n')]);
      chunks.push(chunk); length += chunk.length;
    }
    const xref = length;
    chunks.push(bytes('xref\n0 ' + objects.length + '\n0000000000 65535 f \n' +
      offsets.slice(1).map(n => String(n).padStart(10, '0') + ' 00000 n \n').join('') +
      'trailer\n<< /Size ' + objects.length + ' /Root ' + catalog + ' 0 R >>\nstartxref\n' + xref + '\n%%EOF\n'));
    return join(chunks);
  }

  async function makeReport(options) {
    if (!root.TTGReportLayout) throw new Error('Report layout could not be loaded. Refresh the page.');
    return root.TTGReportLayout.makeReport(options, buildPdf);
  }
  async function download(options) {
    const pdf = await makeReport(options);
    const url = URL.createObjectURL(new Blob([pdf], {type: 'application/pdf'}));
    const link = document.createElement('a'); link.href = url; link.download = 'Traffic-Tech-Field-Work-Report.pdf';
    document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  root.TTGFieldReportPDF = {download, buildPdf, LIVE_URL};
  if (typeof module !== 'undefined' && module.exports) module.exports = root.TTGFieldReportPDF;
})(typeof globalThis !== 'undefined' ? globalThis : window);
