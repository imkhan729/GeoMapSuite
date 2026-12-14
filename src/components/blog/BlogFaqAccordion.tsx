'use client';

import React, { useState } from 'react';
import { ChevronDown, HelpCircle, CheckCircle2 } from 'lucide-react';
import { BlogFaq } from '@/data/blog/posts';

interface BlogFaqAccordionProps {
  faqs: BlogFaq[];
  title?: string;
  subtitle?: string;
}

export function BlogFaqAccordion({
  faqs,
  title = 'Frequently Asked Questions',
  subtitle = 'People Also Ask questions answered by our cartography and geodesy team.',
}: BlogFaqAccordionProps) {
  // First item open by default
  const [openIndices, setOpenIndices] = useState<number[]>([0]);

  const toggleFaq = (index: number) => {
    setOpenIndices((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  const expandAll = () => setOpenIndices(faqs.map((_, i) => i));
  const collapseAll = () => setOpenIndices([]);

  return (
    <section
      id="frequently-asked-questions"
      aria-labelledby="faq-section-heading"
      className="rounded-3xl border border-navy-200 bg-navy-50 p-6 sm:p-10 space-y-6 shadow-xs"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-navy-200 pb-6">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-500">
            <HelpCircle className="h-4 w-4" />
            <span>People Also Ask</span>
          </div>
          <h2
            id="faq-section-heading"
            className="text-2xl sm:text-3xl font-serif font-bold text-navy-900"
          >
            {title}
          </h2>
          <p className="text-sm text-navy-600">{subtitle}</p>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-navy-500 shrink-0">
          <button
            type="button"
            onClick={expandAll}
            className="rounded-lg px-2.5 py-1 hover:bg-[#f0eee8] hover:text-navy-900 transition-colors"
          >
            Expand all
          </button>
          <span>•</span>
          <button
            type="button"
            onClick={collapseAll}
            className="rounded-lg px-2.5 py-1 hover:bg-[#f0eee8] hover:text-navy-900 transition-colors"
          >
            Collapse all
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {faqs.map((faq, index) => {
          const isOpen = openIndices.includes(index);
          return (
            <div
              key={index}
              className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                isOpen
                  ? 'border-brand-500/40 bg-white shadow-xs'
                  : 'border-navy-200 bg-white/70 hover:border-[#d8d5cd] hover:bg-white'
              }`}
            >
              <button
                type="button"
                onClick={() => toggleFaq(index)}
                aria-expanded={isOpen}
                className="w-full text-left p-5 sm:p-6 flex items-start justify-between gap-4 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-brand-500"
              >
                <div className="flex items-start gap-3.5">
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                      isOpen
                        ? 'bg-brand-500 text-white'
                        : 'bg-brand-50 text-brand-600 border border-brand-200'
                    }`}
                  >
                    Q{index + 1}
                  </span>
                  <span className="text-sm sm:text-base font-bold text-navy-900 leading-snug">
                    {faq.question}
                  </span>
                </div>
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-navy-50 border border-navy-200 text-navy-500 transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-brand-500 border-brand-200' : ''
                  }`}
                >
                  <ChevronDown className="h-4 w-4" />
                </div>
              </button>

              {isOpen && (
                <div className="px-5 pb-6 sm:px-6 sm:pb-6 pt-0 border-t border-[#f0eee8]/60 mt-1">
                  <div className="pl-9 sm:pl-9 text-xs sm:text-sm text-navy-600 leading-relaxed space-y-2">
                    <p>{faq.answer}</p>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
