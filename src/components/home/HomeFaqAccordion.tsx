'use client';

import React, { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';

export interface FaqItem {
  q: string;
  a: string;
  category?: string;
}

interface HomeFaqAccordionProps {
  items: FaqItem[];
}

export function HomeFaqAccordion({ items }: HomeFaqAccordionProps) {
  const baseId = useId();
  // Track open state of each item (first item open by default)
  const [openIndices, setOpenIndices] = useState<Set<number>>(new Set([0]));

  const toggleItem = (idx: number) => {
    setOpenIndices((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) {
        next.delete(idx);
      } else {
        next.add(idx);
      }
      return next;
    });
  };

  const expandAll = () => {
    setOpenIndices(new Set(items.map((_, i) => i)));
  };

  const collapseAll = () => {
    setOpenIndices(new Set());
  };

  return (
    <div className="space-y-4">
      {/* Accordion Controls Bar */}
      <div className="flex items-center justify-between text-xs text-navy-500 pb-1">
        <span>Click any question to expand details</span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={expandAll}
            className="text-brand-500 hover:underline font-semibold"
          >
            Expand All
          </button>
          <span>·</span>
          <button
            type="button"
            onClick={collapseAll}
            className="text-navy-500 hover:text-navy-900 font-medium"
          >
            Collapse All
          </button>
        </div>
      </div>

      {/* Accordion Items List. Answers stay in the HTML (hidden) so they remain crawlable. */}
      <div className="divide-y divide-navy-200 overflow-hidden rounded-2xl border border-navy-200/80 bg-white shadow-card">
        {items.map((item, idx) => {
          const isOpen = openIndices.has(idx);
          const panelId = `${baseId}-a${idx}`;

          return (
            <div key={idx} className={isOpen ? 'bg-navy-50/60' : undefined}>
              <h3>
                <button
                  type="button"
                  onClick={() => toggleItem(idx)}
                  className="flex w-full items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-navy-50 sm:px-6 sm:py-5"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-bold tabular-nums text-brand-600 ring-1 ring-inset ring-brand-100">
                    {idx + 1}
                  </span>
                  <span className="flex-1 font-display text-base font-semibold leading-snug text-navy-900 sm:text-[17px]">
                    {item.q}
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`h-5 w-5 shrink-0 text-navy-400 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-brand-500' : ''
                    }`}
                  />
                </button>
              </h3>

              <div id={panelId} hidden={!isOpen} className="px-5 pb-5 sm:px-6 sm:pl-[4.25rem] pl-[3.75rem]">
                <p className="body-copy max-w-[75ch]">{item.a}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
