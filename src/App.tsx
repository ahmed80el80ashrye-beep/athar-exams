import React, { useState, useEffect, useCallback } from 'react';
import { HeroSearch } from './components/HeroSearch';
import { StudentResult } from './components/StudentResult';
import { LookupResult } from './types';
import { lookupSeat } from './utils/lookup';

export default function App() {
  const [lookupResult, setLookupResult] = useState<LookupResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = useCallback(async (seatNo: string) => {
    setIsLoading(true);
    setError(null);
    setLookupResult(null);

    try {
      const data = await lookupSeat(seatNo);
      setLookupResult(data);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'لم يتم العثور على بيانات لرقم الجلوس.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const seat = params.get('seat');
    if (seat && seat.trim()) {
      handleSearch(seat.trim());
    }
  }, [handleSearch]);

  const isResultView = Boolean(lookupResult);

  return (
    <div
      className={`min-h-screen flex flex-col antialiased overflow-x-hidden ${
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
        className={`relative z-10 flex-1 ${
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
          />
        ) : (
          <StudentResult
            result={lookupResult}
            onResetSearch={() => {
              setLookupResult(null);
              setError(null);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
      </main>

      {/* Signature Attribution */}
      <footer className="relative z-10 pb-8 pt-6 px-4 text-center print:pt-4 print:pb-2">
        <div className="max-w-xs mx-auto flex items-center gap-3 mb-2.5">
          <div
            className={`h-px flex-1 ${
              isResultView
                ? 'bg-gradient-to-l from-[#C9A452]/65 to-transparent'
                : 'bg-gradient-to-l from-[#E6C675]/60 to-transparent'
            }`}
          />
          <span
            className={`text-[11px] font-semibold tracking-wide ${
              isResultView ? 'text-[#8A6D25]' : 'text-[#E6C675]/90'
            }`}
          >
            تنفيذ وتطوير
          </span>
          <div
            className={`h-px flex-1 ${
              isResultView
                ? 'bg-gradient-to-r from-[#C9A452]/65 to-transparent'
                : 'bg-gradient-to-r from-[#E6C675]/60 to-transparent'
            }`}
          />
        </div>

        <p
          className={`text-sm sm:text-base font-extrabold tracking-wide ${
            isResultView ? 'text-[#072316]' : 'text-white'
          }`}
        >
          Eng.{' '}
          <span className={isResultView ? 'text-[#967527]' : 'text-[#E6C675]'}>
            أحمد العشري
          </span>
        </p>
        <p
          className={`text-xs mt-0.5 ${
            isResultView ? 'text-[#586960]' : 'text-[#C8D8CE]/90'
          }`}
        >
          مؤسس منصة أثر التعليمية
        </p>
      </footer>
    </div>
  );
}
