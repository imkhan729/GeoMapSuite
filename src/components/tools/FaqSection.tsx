'use client';

import React, { useId, useState } from 'react';
import { HelpCircle, Plus } from 'lucide-react';

export interface FaqItem {
  question: string;
  answer: string;
}

export function FaqSection({ faqs }: { faqs: FaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const baseId = useId();

  return (
    <section className="space-y-6">
      <div className="section-head">
        <p className="eyebrow">
          <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" /> FAQ
        </p>
        <h2 className="heading-2">Frequently asked questions</h2>
      </div>

      <div className="divide-y divide-navy-100 overflow-hidden rounded-2xl border border-navy-200/80 bg-white shadow-card">
        {faqs.map((faq, idx) => {
          const isOpen = openIndex === idx;
          const panelId = `${baseId}-faq-${idx}`;
          return (
            <div key={idx} className={isOpen ? 'bg-brand-50/40' : undefined}>
              <h3>
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-display text-[15px] font-semibold leading-snug text-navy-900 transition-colors hover:text-brand-600 sm:px-6 sm:text-base"
                >
                  <span>{faq.question}</span>
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-all duration-200 ${
                      isOpen ? 'rotate-45 border-brand-500 bg-brand-500 text-white' : 'border-navy-200 text-navy-500'
                    }`}
                    aria-hidden="true"
                  >
                    <Plus className="h-4 w-4" />
                  </span>
                </button>
              </h3>
              {/* Answers stay in the DOM (hidden when closed) so they remain crawlable. */}
              <div id={panelId} hidden={!isOpen} className="px-5 pb-5 sm:px-6">
                <p className="body-copy">{faq.answer}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
