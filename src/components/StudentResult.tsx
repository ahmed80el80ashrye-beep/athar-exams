import React, { useState } from 'react';
import { LookupResult } from '../types';
import {
  FileDown,
  ArrowRight,
  Share2,
  Check,
  MapPin,
  Calendar,
  Clock,
} from 'lucide-react';

interface StudentResultProps {
  result: LookupResult;
  onResetSearch: () => void;
}

function formatCompactTime(label: string): string {
  return label
    .replace(/صباحاً/g, 'ص')
    .replace(/مساءً/g, 'م')
    .replace(/0(\d):/g, '$1:');
}

export const StudentResult: React.FC<StudentResultProps> = ({
  result,
  onResetSearch,
}) => {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/?seat=${encodeURIComponent(String(result.seatNo))}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `جدول رقم جلوس ${result.seatNo}`,
          text: `${result.year} · ${result.department} · ${result.committeeLabel} (${result.location})`,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to copy
      }
    }
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full">
      {/* Clean Balanced Emerald Header with Deep 3D Animated Background */}
      <header className="relative overflow-hidden athar-hero-bg text-white border-b-[3px] border-[#C9A452] print:bg-white print:text-[#042013] print:border-b-2 print:border-[#C9A452]">
        <div aria-hidden="true" className="athar-3d-stage no-print">
          <div className="athar-3d-grid-plane-header" />
          <div className="athar-3d-ring athar-3d-ring-hdr" />
          <div className="athar-3d-orb athar-3d-orb-1" />
          <div className="athar-3d-orb athar-3d-orb-2" />
        </div>
        <div className="relative z-10 max-w-3xl mx-auto px-5 pt-4 pb-6 sm:pt-5 sm:pb-7">
          {/* Top Action Row */}
          <div className="flex items-center justify-end mb-2 no-print">
            <button
              type="button"
              onClick={onResetSearch}
              className="inline-flex items-center gap-2 text-[#062214] bg-gradient-to-b from-[#F2D88D] to-[#D4AF55] hover:brightness-105 font-extrabold text-sm px-4 py-2 rounded-xl transition cursor-pointer min-h-[42px] shadow-[0_3px_0_#8D6E22]"
            >
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              <span>بحث آخر</span>
            </button>
          </div>

          {/* Centered Brand Identity */}
          <div className="flex flex-col items-center text-center gap-3">
            <div className="logo-bezel-sm p-[3px] rounded-full print:shadow-none">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden bg-[#02321D]">
                <img
                  src="/assets/aistudio/LargeTile.scale-400_4deaf98a.png"
                  alt="شعار أثر"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover scale-[1.27] rounded-full"
                />
              </div>
            </div>

            <div className="space-y-1">
              <h1 className="text-[19px] sm:text-[23px] font-extrabold text-[#F0D58A] leading-snug print:text-[#042013]">
                المعهد العالي للتعاون الزراعي بشبرا الخيمة
              </h1>
              <p className="text-[15px] sm:text-base font-semibold text-white/95 print:text-[#42544B]">
                {result.semester}{' '}
                <span className="text-[#E6C675] mx-1">·</span>{' '}
                <span dir="ltr" className="inline-block tabular-nums font-bold">
                  {result.academicYear}
                </span>
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <div className="max-w-3xl mx-auto px-4 sm:px-5 pt-6 pb-6 space-y-8">
        {/* Elevated 3D Student Summary Card */}
        <section className="card-3d-surface rounded-[28px] overflow-hidden print-break-inside-avoid">
          {/* Mint-Tinted Seat Number & Matched Primary Actions */}
          <div className="bg-gradient-to-b from-[#EFF4EF] to-[#E7EFE7] px-5 py-6 sm:px-8 sm:py-7 border-b-2 border-[#C9A452]/45 flex flex-col gap-5">
            <div className="text-center sm:flex sm:items-baseline sm:justify-between sm:text-right gap-4">
              <div>
                <p className="text-sm font-bold text-[#516359] mb-1">
                  رقم الجلوس
                </p>
                <p className="font-mono-num text-[48px] sm:text-[54px] leading-none font-extrabold text-[#033B22] tracking-tight">
                  {result.seatNo}
                </p>
              </div>

              <div className="hidden sm:flex items-center gap-2 text-sm font-bold text-[#033B22]">
                <span>{result.committeeLabel}</span>
                <span className="text-[#C9A452]">·</span>
                <span className="tabular-nums">قسم {result.sectionNo}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3.5 no-print">
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-3d-emerald w-full inline-flex items-center justify-center gap-2 font-extrabold text-[16px] px-4 py-3.5 rounded-2xl cursor-pointer min-h-[54px]"
              >
                <FileDown className="w-5 h-5 text-[#F0D58A] shrink-0" />
                <span className="whitespace-nowrap">تحميل PDF</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="btn-3d-gold-pair w-full inline-flex items-center justify-center gap-2 font-extrabold text-[16px] px-4 py-3.5 rounded-2xl cursor-pointer min-h-[54px]"
              >
                {copied ? (
                  <Check className="w-5 h-5 text-[#062214] shrink-0 stroke-[2.5]" />
                ) : (
                  <Share2 className="w-5 h-5 text-[#062214] shrink-0 stroke-[2.3]" />
                )}
                <span className="whitespace-nowrap">{copied ? 'تم النسخ' : 'مشاركة'}</span>
              </button>
            </div>
          </div>

          {/* Structured Recessed 2-Column Info Tiles */}
          <dl className="p-4 sm:p-6 grid grid-cols-2 gap-3 sm:gap-4 bg-white">
            <div className="bg-[#F5F8F4] border border-[#E1E8DF] rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4">
              <dt className="text-[12px] sm:text-[13px] font-semibold text-[#5E7066] mb-1">
                الفرقة الدراسية
              </dt>
              <dd className="font-extrabold text-[17px] sm:text-[19px] text-[#042013] leading-snug">
                {result.year}
              </dd>
            </div>

            <div className="bg-[#F5F8F4] border border-[#E1E8DF] rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4">
              <dt className="text-[12px] sm:text-[13px] font-semibold text-[#5E7066] mb-1">
                الشعبة
              </dt>
              <dd className="font-extrabold text-[17px] sm:text-[19px] text-[#042013] leading-snug">
                {result.department}
              </dd>
            </div>

            <div className="bg-[#F5F8F4] border border-[#E1E8DF] rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4">
              <dt className="text-[12px] sm:text-[13px] font-semibold text-[#5E7066] mb-1">
                حالة القيد
              </dt>
              <dd className="font-extrabold text-[17px] sm:text-[19px] text-[#042013] leading-snug">
                {result.enrollmentStatus}
              </dd>
            </div>

            <div className="bg-[#F5F8F4] border border-[#E1E8DF] rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4">
              <dt className="text-[12px] sm:text-[13px] font-semibold text-[#5E7066] mb-1">
                مكان اللجنة
              </dt>
              <dd className="font-extrabold text-[16px] sm:text-[18px] text-[#042013] leading-snug">
                {result.location}
              </dd>
            </div>

            <div className="bg-[#0B3B25] rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4 text-white">
              <dt className="text-[12px] sm:text-[13px] font-semibold text-[#F0D58A] mb-1">
                رقم اللجنة
              </dt>
              <dd className="font-extrabold text-[19px] sm:text-[21px] text-white tabular-nums leading-snug">
                {result.committeeLabel}
              </dd>
            </div>

            <div className="bg-[#0B3B25] rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4 text-white">
              <dt className="text-[12px] sm:text-[13px] font-semibold text-[#F0D58A] mb-1">
                رقم القسم
              </dt>
              <dd className="font-mono-num font-extrabold text-[20px] sm:text-[22px] text-white leading-snug">
                {result.sectionNo}
              </dd>
            </div>
          </dl>
        </section>

        {/* Theoretical Exams Schedule — Progressive Large Clear Typography */}
        <section className="space-y-5">
          <div className="flex items-center justify-between gap-3 px-1">
            <h2 className="text-[23px] sm:text-[27px] font-extrabold text-[#042013] leading-tight">
              جدول الامتحانات النظرية
            </h2>
            <span className="text-[14px] sm:text-[15px] font-extrabold text-[#033B22] bg-[#E7EFE7] border border-[#CFDCCF] px-3.5 py-1 rounded-full tabular-nums shrink-0">
              {result.exams.length} مواد
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 print:grid-cols-2 print:gap-3.5">
            {result.exams.map((exam, idx) => (
              <article
                key={exam.id}
                className="card-3d-exam rounded-[24px] overflow-hidden flex flex-col print-break-inside-avoid"
              >
                {/* Crisp subtle gold-emerald top accent line */}
                <div className="h-[4px] w-full bg-gradient-to-l from-[#033B22] via-[#C9A452] to-[#0B5A36]" />

                <div className="p-5 sm:p-6 flex flex-col gap-4">
                  {/* Level 1: Course Name + Number Badge */}
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-extrabold text-[21px] sm:text-[23px] text-[#042013] leading-snug min-w-0">
                      {exam.courseName}
                    </h3>

                    <span className="badge-3d-emerald w-11 h-11 rounded-full text-white font-mono-num font-extrabold text-[18px] flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                  </div>

                  {/* Level 2 → 3 → 4: Progressive Details Hierarchy */}
                  <div className="space-y-3 pt-3 border-t border-[#E6ECE5]">
                    <p className="flex items-center gap-3 text-[17px] sm:text-[18px] font-bold text-[#042013] tabular-nums">
                      <Calendar className="w-5 h-5 text-[#C9A452] shrink-0 stroke-[2.2]" />
                      <span>
                        {exam.day}، {exam.date}
                      </span>
                    </p>

                    <p className="flex items-center gap-3 text-[16px] sm:text-[17px] font-bold text-[#114A31] tabular-nums">
                      <Clock className="w-5 h-5 text-[#C9A452] shrink-0 stroke-[2.2]" />
                      <span>{formatCompactTime(exam.timeLabel)}</span>
                    </p>

                    <p className="flex items-start gap-3 text-[15px] sm:text-[16px] font-semibold text-[#2E4037] leading-snug">
                      <MapPin className="w-5 h-5 text-[#C9A452] shrink-0 mt-0.5 stroke-[2.2]" />
                      <span>
                        {result.location} — {result.committeeLabel}
                      </span>
                    </p>
                  </div>

                  {exam.periodOverrideNote && (
                    <p className="text-[13px] font-semibold text-[#7D5714] bg-[#FFF9ED] border border-[#E6D2A2] rounded-xl px-3.5 py-2.5 leading-relaxed">
                      {exam.periodOverrideNote}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
