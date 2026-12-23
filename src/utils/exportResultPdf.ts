function splitTopLevelSelectors(selectorText: string): string[] {
  const parts: string[] = [];
  let current = '';
  let parenDepth = 0;
  let bracketDepth = 0;

  for (let i = 0; i < selectorText.length; i += 1) {
    const ch = selectorText[i];
    if (ch === '(') parenDepth += 1;
    else if (ch === ')' && parenDepth > 0) parenDepth -= 1;
    else if (ch === '[') bracketDepth += 1;
    else if (ch === ']' && bracketDepth > 0) bracketDepth -= 1;

    if (ch === ',' && parenDepth === 0 && bracketDepth === 0) {
      if (current.trim()) parts.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }

  if (current.trim()) parts.push(current.trim());
  return parts;
}

function scopeSelectorToCapture(selector: string, scopeClass: string): string {
  const trimmed = selector.trim();
  if (!trimmed) return trimmed;
  if (trimmed === 'html' || trimmed === 'body' || trimmed === ':root') {
    return `.${scopeClass}`;
  }
  if (/^(html|body)\s+/.test(trimmed)) {
    return `.${scopeClass} ${trimmed.replace(/^(html|body)\s+/, '')}`;
  }
  if (/^(html|body)([.:#\[])/.test(trimmed)) {
    return `.${scopeClass}${trimmed.replace(/^(html|body)/, '')}`;
  }
  return `.${scopeClass} ${trimmed}`;
}

function extractScopedPrintCss(scopeClass: string): string {
  const collected: string[] = [];

  const visitRules = (rules: CSSRuleList, insidePrintMedia: boolean) => {
    for (let i = 0; i < rules.length; i += 1) {
      const rule = rules[i];

      if (rule instanceof CSSMediaRule) {
        const cond = rule.conditionText || rule.media?.mediaText || '';
        const isPrint = /\bprint\b/i.test(cond);
        if (isPrint || insidePrintMedia) {
          visitRules(rule.cssRules, true);
        }
        continue;
      }

      if (rule instanceof CSSStyleRule) {
        if (insidePrintMedia) {
          const scopedSelectors = splitTopLevelSelectors(rule.selectorText)
            .map((sel) => scopeSelectorToCapture(sel, scopeClass))
            .join(', ');
          if (scopedSelectors) {
            collected.push(`${scopedSelectors} { ${rule.style.cssText} }`);
          }
        }
        if ('cssRules' in rule && (rule as CSSGroupingRule).cssRules?.length) {
          visitRules((rule as CSSGroupingRule).cssRules, insidePrintMedia);
        }
        continue;
      }

      if ('cssRules' in rule && (rule as CSSGroupingRule).cssRules?.length) {
        visitRules((rule as CSSGroupingRule).cssRules, insidePrintMedia);
      }
    }
  };

  for (let s = 0; s < document.styleSheets.length; s += 1) {
    const sheet = document.styleSheets[s];
    try {
      if (sheet.cssRules) {
        visitRules(sheet.cssRules, false);
      }
    } catch {
      // Ignore cross-origin sheets such as Google Fonts CSS (already active on document)
    }
  }

  return `
    .${scopeClass} {
      width: 210mm !important;
      min-height: 297mm !important;
      padding: 9.5mm 11mm !important;
      margin: 0 !important;
      box-sizing: border-box !important;
      background: #ffffff !important;
      color: #082d1e !important;
      direction: rtl !important;
      font-family: 'Cairo', 'Tajawal', system-ui, sans-serif !important;
      -webkit-font-smoothing: antialiased !important;
    }
    .${scopeClass} .no-print {
      display: none !important;
    }
    .${scopeClass} .print-page-footer {
      display: block !important;
    }
    ${collected.join('\n')}
    .${scopeClass} .print-result-root {
      min-height: 276mm !important;
    }
  `;
}

const PRESERVED_BOX_CLASSES = [
  'print-pdf-capture',
  'print-logo-wrap',
  'print-logo-circle',
  'badge-3d-emerald',
  'print-accent-bar',
  'print-footer-line',
  'print-footer-kicker-row',
];

function clearSubpixelTextBoxLocks(node: Node): void {
  if (!(node instanceof HTMLElement)) return;
  if (node.tagName === 'IMG') return;
  if (PRESERVED_BOX_CLASSES.some((cls) => node.classList.contains(cls))) return;

  node.style.removeProperty('inline-size');
  node.style.removeProperty('block-size');
  node.style.removeProperty('min-inline-size');
  node.style.removeProperty('max-inline-size');
  node.style.removeProperty('min-block-size');
  node.style.removeProperty('max-block-size');
}

async function waitForImagesAndFonts(container: HTMLElement): Promise<void> {
  if ('fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font readiness rejects
    }
  }

  const imgs = Array.from(container.querySelectorAll('img'));
  await Promise.all(
    imgs.map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete && img.naturalWidth > 0) {
            resolve();
            return;
          }
          const done = () => resolve();
          img.addEventListener('load', done, { once: true });
          img.addEventListener('error', done, { once: true });
          setTimeout(done, 2500);
        })
    )
  );
}

export async function downloadResultPdf(
  sourceElement: HTMLElement,
  seatNo: number
): Promise<void> {
  const scopeClass = 'print-pdf-capture';
  const [{ domToCanvas }, { jsPDF }] = await Promise.all([
    import('modern-screenshot'),
    import('jspdf'),
  ]);

  const styleEl = document.createElement('style');
  styleEl.setAttribute('data-athar-pdf-style', 'true');
  styleEl.textContent = extractScopedPrintCss(scopeClass);

  const host = document.createElement('div');
  host.style.position = 'fixed';
  host.style.left = '-10000px';
  host.style.top = '0';
  host.style.width = '210mm';
  host.style.zIndex = '-9999';
  host.style.pointerEvents = 'none';
  host.setAttribute('aria-hidden', 'true');

  const captureBox = document.createElement('div');
  captureBox.className = scopeClass;
  captureBox.setAttribute('dir', 'rtl');
  captureBox.setAttribute('lang', 'ar');

  const clone = sourceElement.cloneNode(true) as HTMLElement;
  captureBox.appendChild(clone);
  host.appendChild(captureBox);

  document.head.appendChild(styleEl);
  document.body.appendChild(host);

  try {
    await waitForImagesAndFonts(captureBox);
    // Allow layout & web fonts two animation frames to settle
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
    );

    const targetWidth = Math.ceil(captureBox.getBoundingClientRect().width || 794);
    const targetHeight = Math.ceil(
      Math.max(captureBox.scrollHeight, captureBox.getBoundingClientRect().height || 1123)
    );

    const canvas = await domToCanvas(captureBox, {
      scale: 2.25,
      width: targetWidth,
      height: targetHeight,
      backgroundColor: '#ffffff',
      onCloneEachNode: clearSubpixelTextBoxLocks,
      style: {
        position: 'static',
        left: '0',
        top: '0',
        margin: '0',
      },
    });

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    const pageWidthMm = 210;
    const pageHeightMm = 297;
    const pageHeightPx = Math.round((targetWidth * pageHeightMm) / pageWidthMm);

    if (targetHeight <= pageHeightPx * 1.03) {
      const imgData = canvas.toDataURL('image/jpeg', 0.96);
      pdf.addImage(imgData, 'JPEG', 0, 0, pageWidthMm, pageHeightMm, undefined, 'FAST');
    } else {
      // Multi-page slice fallback if schedule ever exceeds 1 A4 page
      const scaleRatio = canvas.width / targetWidth;
      const slicePx = Math.round(pageHeightPx * scaleRatio);
      let yOffset = 0;
      let pageIdx = 0;

      while (yOffset < canvas.height - 4) {
        const chunkHeight = Math.min(slicePx, canvas.height - yOffset);
        const pageCanvas = document.createElement('canvas');
        pageCanvas.width = canvas.width;
        pageCanvas.height = chunkHeight;
        const ctx = pageCanvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
          ctx.drawImage(
            canvas,
            0,
            yOffset,
            canvas.width,
            chunkHeight,
            0,
            0,
            canvas.width,
            chunkHeight
          );
          const chunkImg = pageCanvas.toDataURL('image/jpeg', 0.96);
          const chunkHeightMm = (chunkHeight / canvas.width) * pageWidthMm;
          if (pageIdx > 0) pdf.addPage();
          pdf.addImage(chunkImg, 'JPEG', 0, 0, pageWidthMm, chunkHeightMm, undefined, 'FAST');
        }
        yOffset += chunkHeight;
        pageIdx += 1;
      }
    }

    pdf.save(`جدول-امتحانات-${seatNo}.pdf`);
  } finally {
    host.remove();
    styleEl.remove();
  }
}
