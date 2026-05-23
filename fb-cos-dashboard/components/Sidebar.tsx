'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, CalendarDays, CheckSquare, BarChart2, Globe, Zap } from 'lucide-react';

const nav = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/calendar',  label: 'Calendar',  icon: CalendarDays },
  { href: '/review',    label: 'Review',     icon: CheckSquare },
  { href: '/analytics', label: 'Analytics',  icon: BarChart2 },
  { href: '/pages',     label: 'Pages',      icon: Globe },
];

export default function Sidebar() {
  const path = usePathname();
  return (
    <aside className="w-56 min-h-screen bg-slate-900 text-slate-100 flex flex-col">
      <div className="px-5 py-5 border-b border-slate-700">
        <div className="flex items-center gap-2">
          <Zap size={20} className="text-blue-400" />
          <span className="font-bold text-white text-sm tracking-wide">FB-COS</span>
        </div>
        <p className="text-xs text-slate-400 mt-0.5">Content Operating System</p>
      </div>
      <nav className="flex-1 py-4 space-y-1 px-2">
        {nav.map(({ href, label, icon: Icon }) => {
          const active = path.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
                active
                  ? 'bg-blue-600 text-white font-medium'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon size={16} />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="px-4 py-4 border-t border-slate-700">
        <p className="text-xs text-slate-500">JDV Pilot · v1.0</p>
      </div>
    </aside>
  );
}
