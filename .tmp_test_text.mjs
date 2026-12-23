import { jsPDF } from 'jspdf';
import fs from 'node:fs';

const doc = new jsPDF({ unit: 'pt' });
doc.text("Ahmed Elashry", 50, 50, { renderingMode: 'invisible' });
doc.text("37001", 50, 80, { renderingMode: 'invisible' });
fs.writeFileSync('.tmp_test_invisible.pdf', Buffer.from(doc.output('arraybuffer')));
console.log("PDF written, size:", fs.statSync('.tmp_test_invisible.pdf').size);
