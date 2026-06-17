'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Calendar, ChevronDown, ChevronLeft, ChevronRight, X } from 'lucide-react';

export interface DateRange {
  startDate: string; // 'YYYY-MM-DD'
  endDate: string;
}

interface DateRangePickerProps {
  value: DateRange;
  onChange: (range: DateRange) => void;
  className?: string;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

const PRESETS = [
  {
    label: 'Last 7 days',
    getDates: (): DateRange => {
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - 7);
      return { startDate: toIsoDate(start), endDate: toIsoDate(end) };
    }
  },
  {
    label: 'Last 30 days',
    getDates: (): DateRange => {
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - 30);
      return { startDate: toIsoDate(start), endDate: toIsoDate(end) };
    }
  },
  {
    label: 'Last 90 days',
    getDates: (): DateRange => {
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - 90);
      return { startDate: toIsoDate(start), endDate: toIsoDate(end) };
    }
  },
  {
    label: 'This year',
    getDates: (): DateRange => {
      const end = new Date();
      const start = new Date(end.getFullYear(), 0, 1);
      return { startDate: toIsoDate(start), endDate: toIsoDate(end) };
    }
  },
  {
    label: 'Last year',
    getDates: (): DateRange => {
      const year = new Date().getFullYear() - 1;
      return { startDate: `${year}-01-01`, endDate: `${year}-12-31` };
    }
  },
];

function toIsoDate(d: Date): string {
  return d.toISOString().split('T')[0];
}

function parseDate(str: string): Date | null {
  if (!str) return null;
  const d = new Date(str + 'T00:00:00');
  return isNaN(d.getTime()) ? null : d;
}

function formatDisplay(dateStr: string): string {
  const d = parseDate(dateStr);
  if (!d) return '—';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number): number {
  return new Date(year, month, 1).getDay();
}

interface CalendarGridProps {
  year: number;
  month: number;
  startDate: string | null;
  endDate: string | null;
  hovered: string | null;
  onDayClick: (dateStr: string) => void;
  onDayHover: (dateStr: string | null) => void;
  onPrev: () => void;
  onNext: () => void;
  showPrev?: boolean;
  showNext?: boolean;
}

function CalendarGrid({
  year, month, startDate, endDate, hovered, onDayClick, onDayHover, onPrev, onNext, showPrev = true, showNext = true
}: CalendarGridProps) {
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  const totalCells = Math.ceil((firstDay + daysInMonth) / 7) * 7;

  const effectiveEnd = hovered && startDate && !endDate ? hovered : endDate;

  const getDateStr = (day: number) => {
    const m = String(month + 1).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    return `${year}-${m}-${d}`;
  };

  const isInRange = (dateStr: string) => {
    if (!startDate || !effectiveEnd) return false;
    const d = dateStr;
    const lo = startDate < effectiveEnd ? startDate : effectiveEnd;
    const hi = startDate < effectiveEnd ? effectiveEnd : startDate;
    return d > lo && d < hi;
  };

  return (
    <div className="w-[200px]">
      {/* Month header */}
      <div className="flex items-center justify-between mb-3">
        {showPrev ? (
          <button
            type="button"
            onClick={onPrev}
            className="w-6 h-6 flex items-center justify-center rounded-[6px] hover:bg-black/5 transition-colors"
          >
            <ChevronLeft size={13} className="text-slate-500" />
          </button>
        ) : <div className="w-6" />}
        <span className="text-[11px] font-bold text-[#1A1A1A]">{MONTHS[month]} {year}</span>
        {showNext ? (
          <button
            type="button"
            onClick={onNext}
            className="w-6 h-6 flex items-center justify-center rounded-[6px] hover:bg-black/5 transition-colors"
          >
            <ChevronRight size={13} className="text-slate-500" />
          </button>
        ) : <div className="w-6" />}
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 gap-0 mb-1">
        {DAYS.map(d => (
          <div key={d} className="text-center text-[9px] font-bold text-slate-400 py-0.5">{d}</div>
        ))}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-0">
        {Array.from({ length: totalCells }, (_, i) => {
          const day = i - firstDay + 1;
          if (day < 1 || day > daysInMonth) {
            return <div key={i} className="h-[26px]" />;
          }
          const dateStr = getDateStr(day);
          const isStart = dateStr === startDate;
          const isEnd = dateStr === endDate;
          const isSelected = isStart || isEnd;
          const inRange = isInRange(dateStr);
          const today = toIsoDate(new Date());
          const isToday = dateStr === today;

          return (
            <button
              key={i}
              type="button"
              onClick={() => onDayClick(dateStr)}
              onMouseEnter={() => onDayHover(dateStr)}
              onMouseLeave={() => onDayHover(null)}
              className={`
                h-[26px] w-full flex items-center justify-center text-[10px] font-semibold transition-all relative
                ${isSelected ? 'bg-[#1A1A1A] text-white rounded-[6px] z-10' : ''}
                ${inRange ? 'bg-black/8 text-[#1A1A1A]' : ''}
                ${!isSelected && !inRange ? 'text-slate-600 hover:bg-black/5 rounded-[6px]' : ''}
                ${isToday && !isSelected ? 'font-black text-[#1A1A1A]' : ''}
              `}
            >
              {day}
              {isToday && !isSelected && (
                <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#1A1A1A]" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export const DateRangePicker: React.FC<DateRangePickerProps> = ({ value, onChange, className = '' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [picking, setPicking] = useState<'start' | 'end'>('start');
  const [tempStart, setTempStart] = useState<string | null>(value.startDate || null);
  const [tempEnd, setTempEnd] = useState<string | null>(value.endDate || null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [leftYear, setLeftYear] = useState(value.startDate ? parseInt(value.startDate.split('-')[0]) : new Date().getFullYear());
  const [leftMonth, setLeftMonth] = useState(value.startDate ? parseInt(value.startDate.split('-')[1]) - 1 : new Date().getMonth());

  const containerRef = useRef<HTMLDivElement>(null);

  // Right calendar = left + 1 month
  const rightMonth = leftMonth === 11 ? 0 : leftMonth + 1;
  const rightYear = leftMonth === 11 ? leftYear + 1 : leftYear;

  useEffect(() => {
    setTempStart(value.startDate || null);
    setTempEnd(value.endDate || null);
  }, [value]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleDayClick = useCallback((dateStr: string) => {
    if (picking === 'start' || (tempStart && tempEnd)) {
      setTempStart(dateStr);
      setTempEnd(null);
      setPicking('end');
    } else {
      // picking === 'end'
      if (tempStart && dateStr < tempStart) {
        setTempEnd(tempStart);
        setTempStart(dateStr);
      } else {
        setTempEnd(dateStr);
      }
      setPicking('start');
    }
  }, [picking, tempStart, tempEnd]);

  const handleApply = () => {
    if (tempStart && tempEnd) {
      onChange({ startDate: tempStart, endDate: tempEnd });
      setIsOpen(false);
    }
  };

  const handlePreset = (preset: typeof PRESETS[0]) => {
    const dates = preset.getDates();
    onChange(dates);
    setTempStart(dates.startDate);
    setTempEnd(dates.endDate);
    setIsOpen(false);
    // Navigate left calendar to start date
    const year = parseInt(dates.startDate.split('-')[0]);
    const month = parseInt(dates.startDate.split('-')[1]) - 1;
    setLeftYear(year);
    setLeftMonth(month);
  };

  const prevMonth = () => {
    if (leftMonth === 0) { setLeftMonth(11); setLeftYear(y => y - 1); }
    else setLeftMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (leftMonth === 11) { setLeftMonth(0); setLeftYear(y => y + 1); }
    else setLeftMonth(m => m + 1);
  };

  const displayText = value.startDate && value.endDate
    ? `${formatDisplay(value.startDate)} – ${formatDisplay(value.endDate)}`
    : 'Select date range';

  const canApply = !!(tempStart && tempEnd);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(v => !v)}
        className="flex items-center gap-2 px-3 py-2 bg-white border border-black/10 rounded-[10px] text-[10px] font-bold text-[#1A1A1A] hover:border-black/25 transition-all shadow-sm w-full min-w-[200px]"
      >
        <Calendar size={12} className="text-slate-400 shrink-0" />
        <span className="flex-1 text-left truncate text-slate-700">{displayText}</span>
        <ChevronDown size={11} className={`text-slate-400 transition-transform shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <div className="absolute top-full mt-2 left-0 z-50 bg-white border border-black/10 rounded-[16px] shadow-2xl p-4 flex gap-4 animate-in fade-in slide-in-from-top-1 duration-150" style={{ minWidth: '460px' }}>
          {/* Presets sidebar */}
          <div className="flex flex-col gap-1 border-r border-black/8 pr-4 min-w-[110px]">
            <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1">Quick Select</p>
            {PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => handlePreset(preset)}
                className="text-left px-2.5 py-1.5 rounded-[8px] text-[10px] font-semibold text-slate-600 hover:bg-[#1A1A1A] hover:text-white transition-all"
              >
                {preset.label}
              </button>
            ))}
          </div>

          {/* Calendars */}
          <div className="flex flex-col gap-3">
            <div className="flex gap-6">
              <CalendarGrid
                year={leftYear} month={leftMonth}
                startDate={tempStart} endDate={tempEnd} hovered={hovered}
                onDayClick={handleDayClick} onDayHover={setHovered}
                onPrev={prevMonth} onNext={nextMonth}
                showPrev={true} showNext={false}
              />
              <CalendarGrid
                year={rightYear} month={rightMonth}
                startDate={tempStart} endDate={tempEnd} hovered={hovered}
                onDayClick={handleDayClick} onDayHover={setHovered}
                onPrev={prevMonth} onNext={nextMonth}
                showPrev={false} showNext={true}
              />
            </div>

            {/* Selection info + apply */}
            <div className="flex items-center justify-between pt-2 border-t border-black/8">
              <div className="flex items-center gap-2 text-[10px] font-semibold text-slate-500">
                <span className={`px-2 py-1 rounded-[6px] border ${picking === 'start' ? 'border-[#1A1A1A] bg-[#1A1A1A] text-white' : 'border-black/10 bg-gray-50'}`}>
                  {tempStart ? formatDisplay(tempStart) : 'Start date'}
                </span>
                <span className="text-slate-300">→</span>
                <span className={`px-2 py-1 rounded-[6px] border ${picking === 'end' ? 'border-[#1A1A1A] bg-[#1A1A1A] text-white' : 'border-black/10 bg-gray-50'}`}>
                  {tempEnd ? formatDisplay(tempEnd) : 'End date'}
                </span>
              </div>
              <button
                type="button"
                onClick={handleApply}
                disabled={!canApply}
                className="px-4 py-1.5 bg-[#1A1A1A] text-white rounded-[8px] text-[10px] font-bold disabled:opacity-30 disabled:cursor-not-allowed hover:bg-black/80 transition-all"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DateRangePicker;
