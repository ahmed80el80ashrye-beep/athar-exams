/**
 * Converts cryptic raw institute location codes from schedule.json
 * into clear, unambiguous Arabic labels for students.
 */
export function formatLocationLabel(raw: string): string {
  const s = raw.replace(/\s+/g, ' ').trim();
  if (!s) return s;

  // Group backlog composite summaries (contains commas or multiple segments)
  if (s.includes('،') || s.includes('/')) {
    return s
      .replace(/ايمن/g, 'يمين')
      .replace(/ايسر/g, 'يسار')
      .replace(/امامي/g, 'أمامي')
      .replace(/مدرج\s*\(\s*(\d+)\s*\)/g, 'مدرج ($1)')
      .replace(/معمل\s*\(\s*(\d+)\s*\)/g, 'معمل ($1)');
  }

  // Computer halls: "قاعة (1) حاسب" or "قاعة (4) حاسب 2"
  const csMatch = s.match(/^قاعة\s*\(\s*(\d+)\s*\)\s*حاسب(?:\s+(\d+))?$/);
  if (csMatch) {
    const hallNo = csMatch[1];
    const partNo = csMatch[2];
    return partNo
      ? `قاعة الحاسب الآلي (${hallNo}) — جزء ${partNo}`
      : `قاعة الحاسب الآلي (${hallNo})`;
  }

  // Research halls: "قاعة 5 بحثية" .. "قاعة 10 بحثية"
  const researchMatch = s.match(/^قاعة\s*(\d+)\s*بحثية$/);
  if (researchMatch) {
    return `القاعة البحثية (${researchMatch[1]})`;
  }

  // Regular classrooms: "قاعة 7", "قاعة 8", "قاعة 9"
  const classRoomMatch = s.match(/^قاعة\s*(\d+)$/);
  if (classRoomMatch) {
    return `القاعة الدراسية (${classRoomMatch[1]})`;
  }

  // Amphitheater balcony: "بلكون مدرج (1) ايمن/وسط/ايسر"
  const balconyMatch = s.match(/^بلكون\s+مدرج\s*\(\s*(\d+)\s*\)\s*(.+)$/);
  if (balconyMatch) {
    const dir = normalizePosition(balconyMatch[2]);
    return `بلكون مدرج (${balconyMatch[1]}) — ${dir}`;
  }

  // Amphitheater 3 internal subdivisions: "مدرج (3) قسم 1..4" (avoid confusion with student sectionNo)
  const amphSectionMatch = s.match(/^مدرج\s*\(\s*(\d+)\s*\)\s*قسم\s*(\d+)$/);
  if (amphSectionMatch) {
    return `مدرج (${amphSectionMatch[1]}) — جزء ${amphSectionMatch[2]}`;
  }

  // General amphitheaters: "مدرج ( 1 ) ايمن امامي", "مدرج (4) خلفي", "مدرج ( 1 ) مسرح"
  const amphMatch = s.match(/^مدرج\s*\(\s*(\d+)\s*\)\s*(.+)$/);
  if (amphMatch) {
    const pos = normalizePosition(amphMatch[2]);
    return `مدرج (${amphMatch[1]}) — ${pos}`;
  }

  // Labs: "معمل (1) ايمن/ايسر"
  const labMatch = s.match(/^معمل\s*\(\s*(\d+)\s*\)\s*(.+)$/);
  if (labMatch) {
    const dir = normalizePosition(labMatch[2]);
    return `معمل (${labMatch[1]}) — ${dir}`;
  }

  // Tents: "خيمة (1) لجنة 6" -> "خيمة (1)" so committee isn't duplicated next to the committee tile
  const tentMatch = s.match(/^خيمة\s*\(\s*(\d+)\s*\)\s*لجنة\s*\d+$/);
  if (tentMatch) {
    return `خيمة (${tentMatch[1]})`;
  }

  return s;
}

function normalizePosition(rawPos: string): string {
  return rawPos
    .trim()
    .replace(/ايمن/g, 'يمين')
    .replace(/ايسر/g, 'يسار')
    .replace(/امامي/g, 'أمامي')
    .replace(/^مسرح$/g, 'المسرح');
}
