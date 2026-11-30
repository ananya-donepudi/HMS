import React from 'react';
import { NavLink } from 'react-router-dom';
import { cn } from '@/src/lib/utils';
import { NavItem } from './AppLayout';

interface MobileNavProps {
  items: NavItem[];
}

export function MobileNav({ items }: MobileNavProps) {
  // Only show up to 5 items on mobile
  const displayItems = items.slice(0, 5);

  return (
    <nav className="md:hidden h-16 border-t border-slate-200 bg-white flex items-center justify-around px-2 shrink-0 pb-safe">
      {displayItems.map((item) => {
        const isRoot = item.href.split('/').length === 2;
        return (
          <NavLink
            key={item.href + item.title}
            to={item.href}
            end={isRoot}
            className={({ isActive }) => cn(
              "flex flex-col items-center justify-center w-full h-full space-y-1",
              isActive ? "text-teal-600" : "text-slate-500"
            )}
          >
            <item.icon className="w-5 h-5" />
            <span className="text-[10px] font-medium">{item.title}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}
