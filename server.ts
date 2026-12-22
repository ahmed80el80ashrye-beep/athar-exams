import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const DB_FILE = path.join(__dirname, 'data', 'official_db.json');

interface ExamEntry {
  id: string;
  year: string;
  yearKey: 'year1' | 'year2' | 'year3' | 'year4';
  deptKeys: ('general' | 'mis' | 'marketing' | 'edu' | 'mgmt' | 'econ')[];
  day: string;
  date: string;
  isoDate: string;
  timeFrom: string;
  timeTo: string;
  timeLabel: string;
  courseName: string;
  audienceText: string;
  periodOverrideNote?: string;
}

interface SeatAllocation {
  id: string;
  year: string;
  yearKey: 'year1' | 'year2' | 'year3' | 'year4';
  department: string;
  deptKey: 'general' | 'mis' | 'marketing' | 'edu' | 'mgmt' | 'econ';
  enrollmentStatus: string;
  periodLabel: string;
  fromSeat: number;
  toSeat: number;
  count: number;
  sectionNo: number;
  committeeNo: number;
  committeeLabel: string;
  location: string;
  note?: string;
}

interface OfficialDatabase {
  meta: {
    project: string;
    institute: string;
    academicYear: string;
    semester: string;
  };
  allocations: SeatAllocation[];
  exams: ExamEntry[];
}

function loadDb(): OfficialDatabase {
  const raw = fs.readFileSync(DB_FILE, 'utf-8');
  return JSON.parse(raw) as OfficialDatabase;
}

function normalizeDigits(input: string): string {
  const map: Record<string, string> = {
    '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4',
    '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9',
    '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4',
    '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9',
  };
  return input.replace(/[٠-٩۰-۹]/g, ch => map[ch] ?? ch).trim();
}

function parseTimeSort(timeFrom: string): number {
  const [hStr, mStr] = timeFrom.split('.');
  let h = Number(hStr || 0);
  const m = Number(mStr || 0);
  if (h >= 1 && h <= 6) h += 12;
  return h * 60 + m;
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Single-seat lookup only — raw database is never exposed publicly
app.get('/api/lookup/:seatNo', (req, res) => {
  const normalized = normalizeDigits(String(req.params.seatNo || ''));
  if (!/^\d+$/.test(normalized)) {
    return res.status(400).json({ error: 'أدخل رقم جلوس صحيح مكون من أرقام فقط.' });
  }

  const seatNum = Number(normalized);
  const db = loadDb();
  const match = db.allocations.find(a => seatNum >= a.fromSeat && seatNum <= a.toSeat);

  if (!match) {
    return res.status(404).json({
      error: `رقم الجلوس (${seatNum}) غير موجود في الجداول المسجلة حالياً.`,
    });
  }

  const exams = db.exams
    .filter(e => e.yearKey === match.yearKey && e.deptKeys.includes(match.deptKey))
    .sort((a, b) => {
      if (a.isoDate !== b.isoDate) return a.isoDate.localeCompare(b.isoDate);
      return parseTimeSort(a.timeFrom) - parseTimeSort(b.timeFrom);
    });

  res.json({
    seatNo: seatNum,
    year: match.year,
    yearKey: match.yearKey,
    department: match.department,
    deptKey: match.deptKey,
    enrollmentStatus: match.enrollmentStatus,
    committeeNo: match.committeeNo,
    committeeLabel: match.committeeLabel,
    sectionNo: match.sectionNo,
    location: match.location,
    periodLabel: match.periodLabel,
    allocationNote: match.note,
    academicYear: db.meta.academicYear,
    semester: db.meta.semester,
    exams,
  });
});

if (process.env.NODE_ENV !== 'production') {
  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({
    server: { middlewareMode: true },
  });
  app.use(vite.middlewares);
} else {
  const distPath = path.resolve(__dirname, 'dist');
  app.use(express.static(distPath));
  app.get('*', (_req, res) => {
    res.sendFile(path.resolve(distPath, 'index.html'));
  });
}

const PORT = Number(process.env.PORT) || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
