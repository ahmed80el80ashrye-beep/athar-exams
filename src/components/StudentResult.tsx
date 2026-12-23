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
import { formatLocationLabel } from '../utils/formatLocation';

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

  const locationLabel = formatLocationLabel(result.location);

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/?seat=${encodeURIComponent(String(result.seatNo))}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `جدول رقم جلوس ${result.seatNo}`,
          text: `${result.studentName ? `${result.studentName} · ` : ''}${result.year} · ${result.department} · ${result.committeeLabel} (${locationLabel})`,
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

  const sectionText = result.sectionRangeLabel ?? String(result.sectionNo);

  const isBlockedReviewName =
    result.studentNameStatus === 'needs_review' ||
    result.studentNameStatus === 'unresolved' ||
    result.studentNameStatus === 'seat_unresolved' ||
    result.studentNameStatus === 'unreadable_seat' ||
    result.studentNameStatus === 'not_in_site';

  return (
    <div className="w-full">
      <div className="w-full no-print">
        {/* Clean Bright Luminous Header with Deep 3D Animated Background */}
      <header className="relative overflow-hidden athar-header-bright text-[#082D1E] border-b-[3px] border-[#C89F3F]/75 print:bg-white print:text-[#082D1E] print:border-b-2 print:border-[#C89F3F]">
        <div aria-hidden="true" className="athar-3d-stage no-print">
          <div className="athar-3d-grid-plane-header" />
          <div className="athar-3d-ring athar-3d-ring-hdr" />
          <div className="athar-3d-orb athar-3d-orb-1" />
          <div className="athar-3d-orb athar-3d-orb-2" />
        </div>
        <div className="relative z-10 max-w-3xl mx-auto px-5 pt-4 pb-6 sm:pt-5 sm:pb-7 print:px-1 print:pt-0 print:pb-2.5">
          {/* Top Action Row */}
          <div className="flex items-center justify-end mb-2 no-print">
            <button
              type="button"
              onClick={onResetSearch}
              className="btn-3d-gold-pair inline-flex items-center gap-2 font-extrabold text-sm px-4 py-2 rounded-xl cursor-pointer min-h-[42px]"
            >
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              <span>بحث آخر</span>
            </button>
          </div>

          {/* Centered Brand Identity (Horizontal clean banner in print) */}
          <div className="flex flex-col items-center text-center gap-3 print:flex-row print:justify-between print:text-right print:gap-3">
            <div className="rounded-full drop-shadow-[0_8px_18px_rgba(11,104,65,0.18)] print:drop-shadow-none print:order-2">
              <div className="w-24 h-24 sm:w-28 sm:h-28 print:w-14 print:h-14 rounded-full overflow-hidden bg-white">
                <img
                  src="/assets/aistudio/LargeTile.scale-400_4deaf98a.png"
                  alt="شعار أثر"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover scale-[1.27] rounded-full"
                />
              </div>
            </div>

            <div className="space-y-1 print:space-y-0.5 print:order-1">
              <h1 className="text-[19px] sm:text-[23px] print:text-[17px] font-extrabold text-[#0B6841] leading-snug print:text-[#082D1E]">
                المعهد العالي للتعاون الزراعي بشبرا الخيمة
              </h1>
              <p className="text-[15px] sm:text-base print:text-[13px] font-semibold text-[#475F53]">
                {result.semester}{' '}
                <span className="text-[#C89F3F] mx-1">·</span>{' '}
                <span dir="ltr" className="inline-block tabular-nums font-bold text-[#9E761F]">
                  {result.academicYear}
                </span>
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <div className="max-w-3xl mx-auto px-4 sm:px-5 pt-6 pb-6 space-y-8 print:px-0 print:pt-2.5 print:pb-0 print:space-y-3">
        {/* Group Backlog Clarification Banner when seat isn't individually listed in the committee map */}
        {result.isGroupBacklog && (
          <aside className="p-4 sm:p-5 print:p-2.5 bg-[#FFFBF2] border border-[#E6CFA0] rounded-2xl print:rounded-xl space-y-1.5 print:space-y-1 print-break-inside-avoid">
            <p className="text-[14px] sm:text-[15px] print:text-[13px] font-extrabold text-[#082D1E]">
              رقم الجلوس{' '}
              <span className="font-mono-num text-[#96701E]">({result.seatNo})</span>{' '}
              مش مدرج في خريطة اللجان المنشورة بشكل فردي.
            </p>
            <p className="text-[13px] sm:text-[14px] print:text-[13px] text-[#3F5349] leading-relaxed">
              ده مش معناه إن الرقم غلط. الطلبة اللي مش مدرجين بأرقام فردية في الخريطة — الباقون للإعادة والتخلفات، وطلبة من الخارج أول فرصة — بيتجمعوا لهذه الفرقة والشعبة في اللجنة الموضحة بالأسفل ({locationLabel} · {result.periodLabel}). راجع موادك ومواعيدها من الجدول، ولو حسّيت إن الرقم اتكتب غلط جرّب تاني.
            </p>
          </aside>
        )}

        {/* Elevated 3D Student Summary Card */}
        <section className="card-3d-surface rounded-[28px] print:rounded-2xl overflow-hidden print-break-inside-avoid">
          {/* Mint-Tinted Seat Number & Verified Student Name */}
          <div className="bg-gradient-to-b from-[#EFF4EF] to-[#E7EFE7] px-5 py-5 sm:px-8 sm:py-6 print:px-4 print:py-2.5 print:bg-[#F5F8F4] border-b-2 border-[#C9A452]/45 flex flex-col gap-4 print:gap-1.5">
            <div className="text-center">
              <p className="text-sm print:text-[13px] font-bold text-[#516359] mb-1 print:mb-0">
                رقم الجلوس
              </p>
              <p className="font-mono-num text-[46px] sm:text-[52px] print:text-[32px] leading-none font-extrabold text-[#033B22] tracking-tight">
                {result.seatNo}
              </p>

              {result.studentName ? (
                <div className="mt-3.5 pt-3 print:mt-1.5 print:pt-1.5 border-t border-[#C9A452]/35">
                  <p className="text-[20px] sm:text-[23px] print:text-[16px] font-extrabold text-[#042013] leading-[1.45]">
                    {result.studentName}
                  </p>
                </div>
              ) : result.studentNameStatus === 'needs_review' ||
                result.studentNameStatus === 'unresolved' ||
                result.studentNameStatus === 'seat_unresolved' ||
                result.studentNameStatus === 'unreadable_seat' ||
                result.studentNameStatus === 'not_in_site' ? (
                <p className="mt-2.5 print:mt-1 text-[13px] sm:text-[13.5px] print:text-[12px] font-semibold text-[#7A6329] leading-relaxed">
                  الاسم قيد المراجعة، راجع شؤون الطلاب
                </p>
              ) : null}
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

          {/* Structured Equal-Height Info Tiles */}
          <dl className="p-4 sm:p-6 print:p-2.5 grid grid-cols-2 print:grid-cols-3 gap-3 sm:gap-4 print:gap-2 bg-white items-stretch">
            <div className="bg-[#F5F8F4] border border-[#E1E8DF] rounded-2xl print:rounded-xl px-4 py-3.5 sm:px-5 sm:py-4 print:px-3 print:py-2 flex flex-col justify-between">
              <dt className="text-[12px] sm:text-[13px] print:text-[13px] font-semibold text-[#5E7066] mb-1 print:mb-0.5">
                الفرقة الدراسية
              </dt>
              <dd className="font-extrabold text-[17px] sm:text-[19px] print:text-[14px] text-[#042013] leading-[1.45]">
                {result.year}
              </dd>
            </div>

            <div className="bg-[#F5F8F4] border border-[#E1E8DF] rounded-2xl print:rounded-xl px-4 py-3.5 sm:px-5 sm:py-4 print:px-3 print:py-2 flex flex-col justify-between">
              <dt className="text-[12px] sm:text-[13px] print:text-[13px] font-semibold text-[#5E7066] mb-1 print:mb-0.5">
                الشعبة
              </dt>
              <dd className="font-extrabold text-[17px] sm:text-[19px] print:text-[14px] text-[#042013] leading-[1.45]">
                {result.department}
              </dd>
            </div>

            <div className="bg-[#F5F8F4] border border-[#E1E8DF] rounded-2xl print:rounded-xl px-4 py-3.5 sm:px-5 sm:py-4 print:px-3 print:py-2 flex flex-col justify-between">
              <dt className="text-[12px] sm:text-[13px] print:text-[13px] font-semibold text-[#5E7066] mb-1 print:mb-0.5">
                حالة القيد
              </dt>
              <dd className="font-extrabold text-[17px] sm:text-[19px] print:text-[13.5px] text-[#042013] leading-[1.45]">
                {result.enrollmentStatus}
              </dd>
            </div>

            <div className="bg-[#F5F8F4] border border-[#E1E8DF] rounded-2xl print:rounded-xl px-4 py-3.5 sm:px-5 sm:py-4 print:px-3 print:py-2 flex flex-col justify-between">
              <dt className="text-[12px] sm:text-[13px] print:text-[13px] font-semibold text-[#5E7066] mb-1 print:mb-0.5">
                مكان اللجنة
              </dt>
              <dd className="font-extrabold text-[16px] sm:text-[18px] print:text-[13.5px] text-[#042013] leading-[1.45]">
                {locationLabel}
              </dd>
            </div>

            <div className="print-tile-highlight bg-gradient-to-b from-[#0E7A4D] to-[#0A5A39] border-t-2 border-[#E5C66B]/80 rounded-2xl print:rounded-xl px-4 py-3.5 sm:px-5 sm:py-4 print:px-3 print:py-2 text-white shadow-[0_10px_24px_-12px_rgba(11,104,65,0.45)] flex flex-col justify-between">
              <dt className="text-[12px] sm:text-[13px] print:text-[13px] font-semibold text-[#F6E1A1] mb-1 print:mb-0.5">
                رقم اللجنة
              </dt>
              <dd className="font-extrabold text-[19px] sm:text-[21px] print:text-[15px] text-white tabular-nums leading-[1.45]">
                {result.committeeLabel}
              </dd>
            </div>

            <div className="print-tile-highlight bg-gradient-to-b from-[#0E7A4D] to-[#0A5A39] border-t-2 border-[#E5C66B]/80 rounded-2xl print:rounded-xl px-4 py-3.5 sm:px-5 sm:py-4 print:px-3 print:py-2 text-white shadow-[0_10px_24px_-12px_rgba(11,104,65,0.45)] flex flex-col justify-between">
              <dt className="text-[12px] sm:text-[13px] print:text-[13px] font-semibold text-[#F6E1A1] mb-1 print:mb-0.5">
                {result.sectionRangeLabel ? 'الأقسام' : 'رقم القسم'}
              </dt>
              <dd className="font-mono-num font-extrabold text-[20px] sm:text-[22px] print:text-[15px] text-white leading-[1.45]">
                {sectionText}
              </dd>
            </div>
          </dl>
        </section>

        {/* Theoretical Exams Schedule — Equal-Height Cards, Clean Unclipped Arabic Typography */}
        <section className="space-y-5 print:space-y-2">
          <div className="print-keep-with-next flex items-center justify-between gap-3 px-1">
            <h2 className="text-[23px] sm:text-[27px] print:text-[17px] font-extrabold text-[#042013] leading-tight">
              جدول الامتحانات النظرية
            </h2>
            <span className="text-[14px] sm:text-[15px] print:text-[13px] font-extrabold text-[#033B22] bg-[#E7EFE7] border border-[#CFDCCF] px-3.5 py-1 print:px-2.5 print:py-0.5 rounded-full tabular-nums shrink-0">
              {result.exams.length} مواد
            </span>
          </div>

          <div className="exams-grid grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 print:grid-cols-2 print:gap-[6px] items-stretch">
            {result.exams.map((exam, idx) => (
              <article
                key={exam.id}
                className="exam-card h-full card-3d-exam rounded-[24px] print:rounded-xl overflow-hidden flex flex-col print-break-inside-avoid"
              >
                {/* Crisp subtle gold-emerald top accent line */}
                <div className="print-accent-bar h-[4px] print:h-[3px] w-full bg-gradient-to-l from-[#0B6841] via-[#D8B252] to-[#148F5C]" />

                <div className="exam-card-body flex-1 p-5 sm:p-6 print:p-2 flex flex-col gap-3.5 print:gap-1.5">
                  {/* Level 1: Uniform Aligned Header Row (no overflow clipping on Arabic dots) */}
                  <div className="flex items-center justify-between gap-3 print:gap-2 min-h-[54px] sm:min-h-[60px] print:min-h-[38px]">
                    <h3 className="font-extrabold text-[20px] sm:text-[22px] print:text-[15px] text-[#042013] leading-[1.4] min-w-0">
                      {exam.courseName}
                    </h3>

                    <span className="badge-3d-emerald w-10 h-10 sm:w-11 sm:h-11 print:w-7 print:h-7 rounded-full text-white font-mono-num font-extrabold text-[17px] sm:text-[18px] print:text-[13px] flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                  </div>

                  {/* Level 2 → 3 → 4: Progressive Details Hierarchy */}
                  <div className="space-y-2.5 print:space-y-1 pt-3 print:pt-1.5 border-t border-[#E6ECE5] flex-1">
                    <p className="flex items-center gap-2.5 print:gap-1.5 text-[16.5px] sm:text-[18px] print:text-[13.5px] font-bold text-[#042013] tabular-nums leading-[1.45]">
                      <Calendar className="w-5 h-5 print:w-3.5 print:h-3.5 text-[#C9A452] shrink-0 stroke-[2.2]" />
                      <span>
                        {exam.day}،{' '}
                        <span dir="ltr" className="inline-block">
                          {exam.date}
                        </span>
                      </span>
                    </p>

                    <p className="flex items-center gap-2.5 print:gap-1.5 text-[16px] sm:text-[17px] print:text-[13.5px] font-bold text-[#114A31] tabular-nums leading-[1.45]">
                      <Clock className="w-5 h-5 print:w-3.5 print:h-3.5 text-[#C9A452] shrink-0 stroke-[2.2]" />
                      <span>
                        {result.isGroupBacklog
                          ? formatCompactTime(result.periodLabel)
                          : formatCompactTime(exam.timeLabel)}
                      </span>
                    </p>

                    <p className="flex items-start gap-2.5 print:gap-1.5 text-[15px] sm:text-[16px] print:text-[13px] font-semibold text-[#2E4037] leading-[1.45]">
                      <MapPin className="w-5 h-5 print:w-3.5 print:h-3.5 text-[#C9A452] shrink-0 mt-0.5 stroke-[2.2]" />
                      <span>
                        {locationLabel.includes('لجنة')
                          ? locationLabel
                          : `${locationLabel} · ${result.committeeLabel}`}
                      </span>
                    </p>
                  </div>

                  {exam.periodOverrideNote && !result.isGroupBacklog && (
                    <p className="text-[13px] print:text-[12.5px] font-semibold text-[#7D5714] bg-[#FFF9ED] border border-[#E6D2A2] rounded-xl print:rounded-lg px-3.5 py-2.5 print:px-2 print:py-1 leading-snug mt-auto">
                      {exam.periodOverrideNote}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Refined Classical Editorial Prayer Note — Screen ONLY, excluded from PDF */}
        <aside className="no-print pt-4 pb-1 px-3 text-center max-w-lg mx-auto">
          <div className="flex items-center justify-center gap-3 mb-3">
            <span className="h-px w-14 bg-gradient-to-l from-[#C89F3F]/65 to-transparent" />
            <span aria-hidden="true" className="text-[#C89F3F] text-[9px] leading-none">
              ◆
            </span>
            <span className="h-px w-14 bg-gradient-to-r from-[#C89F3F]/65 to-transparent" />
          </div>

          <p className="font-editorial text-[20px] sm:text-[22px] text-[#0B4D31] leading-[1.75] font-normal">
            خالص الأمنيات بالتوفيق والسداد
            <br />
            ولا تنسوني من صالح دعائكم بظهر الغيب
          </p>

          <p className="text-[13px] font-bold text-[#8E6A1E] mt-1.5 tracking-wide">
            أخوكم أحمد السيد العشري
          </p>
        </aside>
      </div>
      </div>

      {/* Dedicated Single-Page A4 Print Sheet — Strictly visible in @media print */}
      <section className="print-only-sheet" dir="rtl" aria-hidden="true">
        <div className="print-sheet-body">
          {/* Unified Compact Top Block */}
          <div className="print-hero-box">
            <div className="print-hero-banner">
              <div className="print-institute-brand">
                <div className="print-logo-img">
                  <img
                    src="/assets/aistudio/LargeTile.scale-400_4deaf98a.png"
                    alt="شعار أثر"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div>
                  <h1 className="print-institute-name">
                    المعهد العالي للتعاون الزراعي بشبرا الخيمة
                  </h1>
                  <p className="print-semester-line">
                    {result.semester} ·{' '}
                    <span dir="ltr" className="inline-block tabular-nums font-bold">
                      {result.academicYear}
                    </span>
                  </p>
                </div>
              </div>

              <div className="print-seat-box">
                <p className="print-meta-label">رقم الجلوس</p>
                <p className="print-seat-num">{result.seatNo}</p>
              </div>
            </div>

            {result.studentName ? (
              <div className="print-name-bar">
                <span className="print-meta-label">اسم الطالب:</span>
                <span className="print-student-name">{result.studentName}</span>
              </div>
            ) : isBlockedReviewName ? (
              <div className="print-name-bar">
                <span className="print-meta-label">اسم الطالب:</span>
                <span className="print-review-note">الاسم قيد المراجعة، راجع شؤون الطلاب</span>
              </div>
            ) : null}

            <div className="print-meta-grid">
              <div className="print-meta-cell">
                <p className="print-meta-label">الفرقة الدراسية</p>
                <p className="print-meta-value">{result.year}</p>
              </div>
              <div className="print-meta-cell">
                <p className="print-meta-label">الشعبة</p>
                <p className="print-meta-value">{result.department}</p>
              </div>
              <div className="print-meta-cell">
                <p className="print-meta-label">حالة القيد</p>
                <p className="print-meta-value">{result.enrollmentStatus}</p>
              </div>
              <div className="print-meta-cell print-meta-cell-tint">
                <p className="print-meta-label">رقم اللجنة</p>
                <p className="print-meta-value">{result.committeeLabel}</p>
              </div>
              <div className="print-meta-cell print-meta-cell-tint">
                <p className="print-meta-label">
                  {result.sectionRangeLabel ? 'الأقسام' : 'رقم القسم'}
                </p>
                <p className="print-meta-value tabular-nums">{sectionText}</p>
              </div>
              <div className="print-meta-cell print-meta-cell-tint">
                <p className="print-meta-label">مكان اللجنة</p>
                <p className="print-meta-value">{locationLabel}</p>
              </div>
            </div>
          </div>

          {result.isGroupBacklog && (
            <div className="print-backlog-note">
              <strong>تنبيه:</strong> رقم الجلوس ({result.seatNo}) غير مدرج فردياً في خريطة اللجان،
              ويتجمع طلاب الباقون للإعادة والتخلفات ومن الخارج أول فرصة في ({locationLabel} ·{' '}
              {result.periodLabel}).
            </div>
          )}

          {/* Real 7-Column Exams Table */}
          <div>
            <div className="print-table-heading">
              <h2>جدول الامتحانات النظرية</h2>
              <span className="print-table-count">{result.exams.length} مواد</span>
            </div>

            <table className="print-exams-table" dir="rtl">
              <colgroup>
                <col style={{ width: '4%' }} />
                <col style={{ width: '25%' }} />
                <col style={{ width: '10%' }} />
                <col style={{ width: '14%' }} />
                <col style={{ width: '18%' }} />
                <col style={{ width: '9%' }} />
                <col style={{ width: '20%' }} />
              </colgroup>
              <thead>
                <tr>
                  <th style={{ textAlign: 'center' }}>م</th>
                  <th>المادة</th>
                  <th>اليوم</th>
                  <th>التاريخ</th>
                  <th>الوقت</th>
                  <th>اللجنة</th>
                  <th>مكان اللجنة</th>
                </tr>
              </thead>
              <tbody>
                {result.exams.map((exam, idx) => (
                  <tr key={`print-${exam.id}`}>
                    <td className="print-col-idx">{idx + 1}</td>
                    <td>
                      <div className="print-course-name">{exam.courseName}</div>
                      {exam.periodOverrideNote && !result.isGroupBacklog && (
                        <div className="print-course-note">{exam.periodOverrideNote}</div>
                      )}
                    </td>
                    <td className="print-table-meta">{exam.day}</td>
                    <td className="print-table-meta print-nowrap">
                      <span dir="ltr" className="inline-block">
                        {exam.date}
                      </span>
                    </td>
                    <td className="print-table-meta print-nowrap">
                      {result.isGroupBacklog
                        ? formatCompactTime(result.periodLabel)
                        : formatCompactTime(exam.timeLabel)}
                    </td>
                    <td className="print-table-meta">{result.committeeLabel}</td>
                    <td className="print-table-meta">{locationLabel}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <footer className="print-sheet-footer">
          <span>منصة أثر التعليمية · hiac-exams.vercel.app</span>
        </footer>
      </section>
    </div>
  );
};
