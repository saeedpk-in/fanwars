"use client";

import React, { useState, useRef, useEffect } from "react";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Clock } from "lucide-react";

interface DateTimePickerProps {
  value: string; // ISO or local date-time string (e.g. 2026-06-09T18:00)
  onChange: (val: string) => void;
  required?: boolean;
  placeholder?: string;
}

export default function DateTimePicker({ value, onChange, required = false, placeholder = "Pick a date & time" }: DateTimePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Parse initial value or default to current date
  const initialDate = value ? new Date(value) : new Date();
  const [selectedDate, setSelectedDate] = useState<Date>(initialDate);
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date(initialDate.getFullYear(), initialDate.getMonth(), 1));

  const [hours, setHours] = useState<number>(initialDate.getHours());
  const [minutes, setMinutes] = useState<number>(initialDate.getMinutes());

  // Close popover on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Update component states if prop value changes externally
  useEffect(() => {
    if (value) {
      const d = new Date(value);
      if (!isNaN(d.getTime())) {
        setSelectedDate(d);
        setHours(d.getHours());
        setMinutes(d.getMinutes());
      }
    }
  }, [value]);

  // Format the output date string (YYYY-MM-DDTHH:MM)
  const formatDateTimeLocal = (date: Date, hr: number, min: number) => {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");
    const hh = String(hr).padStart(2, "0");
    const mi = String(min).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}T${hh}:${mi}`;
  };

  const handleDateSelect = (day: number) => {
    const newDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    setSelectedDate(newDate);
    const formatted = formatDateTimeLocal(newDate, hours, minutes);
    onChange(formatted);
  };

  const handleTimeChange = (type: "hours" | "minutes", val: number) => {
    let newHr = hours;
    let newMin = minutes;
    if (type === "hours") {
      newHr = Math.min(23, Math.max(0, val));
      setHours(newHr);
    } else {
      newMin = Math.min(59, Math.max(0, val));
      setMinutes(newMin);
    }
    const formatted = formatDateTimeLocal(selectedDate, newHr, newMin);
    onChange(formatted);
  };

  // Calendar logic helpers
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay(); // 0 = Sunday, 1 = Monday, etc.

  const prevDaysInMonth = new Date(year, month, 0).getDate();

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(year, month + 1, 1));
  };

  // Helper to format date display on button trigger
  const displayValue = () => {
    if (!value) return placeholder;
    const d = new Date(value);
    if (isNaN(d.getTime())) return placeholder;

    return d.toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true
    });
  };

  const isToday = (day: number) => {
    const today = new Date();
    return today.getDate() === day && today.getMonth() === month && today.getFullYear() === year;
  };

  const isSelected = (day: number) => {
    return selectedDate.getDate() === day && selectedDate.getMonth() === month && selectedDate.getFullYear() === year;
  };

  return (
    <div className="relative w-full" ref={containerRef}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between bg-zinc-900/60 border border-zinc-850 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-left text-zinc-300 hover:text-white transition-colors cursor-pointer outline-none"
      >
        <span className={value ? "text-white font-medium" : "text-zinc-500"}>
          {displayValue()}
        </span>
        <CalendarIcon className="w-4 h-4 text-zinc-500 hover:text-zinc-300 shrink-0 ml-2" />
      </button>

      {/* Popover */}
      {isOpen && (
        <div className="absolute z-50 mt-2 left-0 w-80 bg-zinc-900 border border-zinc-800 rounded-2xl p-4 shadow-2xl shadow-black/80 flex flex-col gap-4 animate-in fade-in slide-in-from-top-2 duration-150">
          
          {/* Calendar Header */}
          <div className="flex items-center justify-between border-b border-zinc-800/80 pb-2">
            <span className="text-xs font-bold text-white uppercase tracking-wider">
              {monthNames[month]} {year}
            </span>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="p-1 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                className="p-1 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Calendar Grid */}
          <div>
            {/* Weekday headers */}
            <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-zinc-500 mb-1">
              {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map(day => (
                <div key={day}>{day}</div>
              ))}
            </div>

            {/* Days grid */}
            <div className="grid grid-cols-7 gap-1">
              {/* Previous month day placeholders */}
              {Array.from({ length: firstDayIndex }).map((_, idx) => {
                const dayNum = prevDaysInMonth - firstDayIndex + idx + 1;
                return (
                  <div
                    key={`prev-${idx}`}
                    className="text-center py-1.5 text-[11px] text-zinc-700 font-medium select-none"
                  >
                    {dayNum}
                  </div>
                );
              })}

              {/* Current month days */}
              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const dayNum = idx + 1;
                const active = isSelected(dayNum);
                const current = isToday(dayNum);

                return (
                  <button
                    key={`curr-${dayNum}`}
                    type="button"
                    onClick={() => handleDateSelect(dayNum)}
                    className={`text-center py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                      active
                        ? "bg-emerald-500 text-zinc-950 shadow-md shadow-emerald-500/20"
                        : current
                        ? "bg-zinc-800 text-emerald-400 border border-emerald-500/20"
                        : "text-zinc-300 hover:bg-zinc-800 hover:text-white"
                    }`}
                  >
                    {dayNum}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Time Selector */}
          <div className="border-t border-zinc-800/80 pt-3 flex items-center justify-between">
            <span className="text-[10px] font-bold text-zinc-550 uppercase tracking-widest flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-emerald-400" />
              Set Time
            </span>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min="0"
                max="23"
                value={String(hours).padStart(2, "0")}
                onChange={(e) => handleTimeChange("hours", parseInt(e.target.value) || 0)}
                className="w-10 bg-zinc-950 border border-zinc-800 rounded-lg py-1 text-center text-xs text-white font-bold outline-none focus:border-emerald-500"
              />
              <span className="text-zinc-600 font-bold">:</span>
              <input
                type="number"
                min="0"
                max="59"
                value={String(minutes).padStart(2, "0")}
                onChange={(e) => handleTimeChange("minutes", parseInt(e.target.value) || 0)}
                className="w-10 bg-zinc-950 border border-zinc-800 rounded-lg py-1 text-center text-xs text-white font-bold outline-none focus:border-emerald-500"
              />
              <span className="text-[10px] font-bold text-zinc-500 uppercase ml-1">Hrs</span>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
