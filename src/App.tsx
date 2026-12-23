import React, { useState, useEffect, useCallback } from 'react';
import { HeroSearch } from './components/HeroSearch';
import { StudentResult } from './components/StudentResult';
import { BacklogBlock, LookupResult } from './types';
import { lookupSeat, SeatNotFoundError, preloadAllData } from './utils/lookup';

export default function App() {
  const [lookupResult, setLookupResult] = useState<LookupResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notFoundInfo, setNotFoundInfo] = useState<{
    seatNo: number;
    backlogBlocks: BacklogBlock[];
    studentName?: string;
  } | null>(null);

  const handleSearch = useCallback(async (seatNo: string) => {
    setIsLoading(true);
    setError(null);
    setNotFoundInfo(null);
    setLookupResult(null);

    try {
      const data = await lookupSeat(seatNo);
      setLookupResult(data);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      if (err instanceof SeatNotFoundError) {
        setNotFoundInfo({
          seatNo: err.seatNo,
          backlogBlocks: err.backlogBlocks,
          studentName: err.studentName,
        });
      } else {
        setError(err instanceof Error ? err.message : 'لم يتم العثور على بيانات لرقم الجلوس.');
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    preloadAllData();
    const params = new URLSearchParams(window.location.search);
    const seat = params.get('seat');
    if (seat && seat.trim()) {
      handleSearch(seat.trim());
    }
  }, [handleSearch]);

  const isResultView = Boolean(lookupResult);

  return (
    <div
      className={`min-h-screen flex flex-col antialiased overflow-x-hidden print:overflow-visible print:min-h-0 print:block ${
        isResultView ? 'athar-result-bg' : 'athar-hero-bg'
      }`}
      dir="rtl"
    >
      {/* Deep 3D animated perspective stage behind logo & headline */}
      {!isResultView && (
        <div aria-hidden="true" className="athar-3d-stage fixed inset-0 no-print">
          <div className="athar-3d-grid-plane" />
          <div className="athar-3d-ring athar-3d-ring-1" />
          <div className="athar-3d-ring athar-3d-ring-2" />
          <div className="athar-3d-orb athar-3d-orb-1" />
          <div className="athar-3d-orb athar-3d-orb-2" />
          <div className="athar-3d-orb athar-3d-orb-3" />
        </div>
      )}

      <main
        className={`relative z-10 flex-1 print:flex-none ${
          isResultView
            ? 'w-full'
            : 'flex items-center justify-center px-4 pt-8 pb-6 sm:py-10'
        }`}
      >
        {!lookupResult ? (
          <HeroSearch
            onSearch={handleSearch}
            isLoading={isLoading}
            error={error}
            notFoundInfo={notFoundInfo}
          />
        ) : (
          <StudentResult
            result={lookupResult}
            onResetSearch={() => {
              setLookupResult(null);
              setError(null);
              setNotFoundInfo(null);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
      </main>

      {/* Signature Attribution (screen only; print sheet renders its own compact A4 footer) */}
      <footer className="no-print relative z-10 pb-8 pt-6 px-4 text-center">
        <div className="max-w-xs mx-auto flex items-center gap-3 mb-2.5 print:mb-1">
          <div className="h-px flex-1 bg-gradient-to-l from-[#C89F3F]/65 to-transparent" />
          <span className="text-[11px] font-bold text-[#96701E] tracking-wide">
            تنفيذ وتطوير
          </span>
          <div className="h-px flex-1 bg-gradient-to-r from-[#C89F3F]/65 to-transparent" />
        </div>

        <p className="text-sm sm:text-base print:text-[13px] font-extrabold tracking-wide text-[#082D1E]">
          م. <span className="text-[#9E761F]">أحمد السيد العشري</span>
        </p>
        <p className="text-xs print:text-[11.5px] font-medium text-[#4E6559] mt-0.5">
          مؤسس منصة أثر التعليمية
          <span className="hidden print:inline text-[#C89F3F] mx-1.5">·</span>
          <span dir="ltr" className="hidden print:inline font-mono-num text-[#0B6841] font-bold">
            hiac-exams.vercel.app
          </span>
        </p>
      </footer>
    </div>
  );
}
