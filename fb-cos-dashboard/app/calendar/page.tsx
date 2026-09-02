'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Page, ContentEntry, CONTENT_TYPE_COLORS, STATUS_COLORS } from '@/lib/types';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, parseISO, addMonths, subMonths } from 'date-fns';

export default function CalendarPage() {
  const router = useRouter();
  const [pages, setPages] = useState<Page[]>([]);
  const [selectedPage, setSelectedPage] = useState('');
  const [entries, setEntries] = useState<ContentEntry[]>([]);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    (api.pages.list(true) as Promise<Page[]>).then((p) => {
      setPages(p);
      if (p.length > 0) setSelectedPage(p[0].id);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedPage) return;
    const from = format(startOfMonth(currentMonth), 'yyyy-MM-dd');
    const to = format(endOfMonth(currentMonth), 'yyyy-MM-dd');
    (api.content.list({ page_id: selectedPage, date_from: from, date_to: to }) as Promise<ContentEntry[]>)
      .then(setEntries)
      .catch(() => {});
  }, [selectedPage, currentMonth]);

  const days = eachDayOfInterval({ start: startOfMonth(currentMonth), end: endOfMonth(currentMonth) });
  const firstDayOfWeek = startOfMonth(currentMonth).getDay();

  function getEntriesForDay(day: Date) {
    return entries.filter((e) => isSameDay(parseISO(e.scheduled_date), day));
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Content Calendar</h1>
          <p className="text-sm text-gray-500 mt-0.5">30-day view — click any post to edit</p>
        </div>
        <select
          value={selectedPage}
          onChange={(e) => setSelectedPage(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500 bg-white"
        >
          {pages.map((p) => <option key={p.id} value={p.id}>{p.page_name}</option>)}
        </select>
      </div>

      {/* Month nav */}
      <div className="flex items-center gap-4 mb-4">
        <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} className="p-1 rounded-sm hover:bg-gray-100">
          <ChevronLeft size={18} />
        </button>
        <span className="font-semibold text-gray-900 w-36 text-center">{format(currentMonth, 'MMMM yyyy')}</span>
        <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} className="p-1 rounded-sm hover:bg-gray-100">
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-2 mb-4">
        {Object.entries(CONTENT_TYPE_COLORS).map(([type, color]) => (
          <span key={type} className={`text-xs px-2 py-0.5 rounded-sm border ${color}`}>{type}</span>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-xs">
        {/* Day headers */}
        <div className="grid grid-cols-7 border-b border-gray-200">
          {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d) => (
            <div key={d} className="py-2 text-center text-xs font-medium text-gray-500">{d}</div>
          ))}
        </div>

        {/* Calendar cells */}
        <div className="grid grid-cols-7">
          {/* Empty cells for offset */}
          {Array.from({ length: firstDayOfWeek }).map((_, i) => (
            <div key={`empty-${i}`} className="min-h-[100px] border-b border-r border-gray-100 bg-gray-50" />
          ))}

          {days.map((day) => {
            const dayEntries = getEntriesForDay(day);
            const isToday = isSameDay(day, new Date());
            return (
              <div
                key={day.toISOString()}
                className={`min-h-[100px] border-b border-r border-gray-100 p-1.5 ${isToday ? 'bg-blue-50' : ''}`}
              >
                <span className={`text-xs font-medium block mb-1 ${isToday ? 'text-blue-600' : 'text-gray-500'}`}>
                  {format(day, 'd')}
                </span>
                <div className="space-y-0.5">
                  {dayEntries.slice(0, 3).map((e) => (
                    <div
                      key={e.id}
                      onClick={() => router.push(`/editor/${e.id}`)}
                      className={`text-xs px-1.5 py-0.5 rounded-sm cursor-pointer truncate border ${CONTENT_TYPE_COLORS[e.content_type]} hover:opacity-80`}
                      title={e.title || ''}
                    >
                      {e.title || e.hook?.slice(0, 30) || '—'}
                    </div>
                  ))}
                  {dayEntries.length > 3 && (
                    <div className="text-xs text-gray-400 px-1">+{dayEntries.length - 3} more</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
