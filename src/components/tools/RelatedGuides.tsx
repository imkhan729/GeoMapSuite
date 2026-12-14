'use client';

import React from 'react';
import Link from 'next/link';
import { BookOpen, ArrowRight } from 'lucide-react';
import { trackRelatedGuideClick } from '@/lib/analytics';

/**
 * Plain serializable guide summary passed from the server tool page, so the
 * full guides registry (section text) never enters the client bundle.
 */
export interface RelatedGuideSummary {
  slug: string;
  title: string;
  description: string;
  category: string;
  readTime: string;
}

export function RelatedGuides({
  toolSlug,
  guides,
}: {
  toolSlug: string;
  guides: RelatedGuideSummary[];
}) {
  if (guides.length === 0) return null;

  return (
    <section className="space-y-6" aria-label="Related guides">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="section-head">
          <p className="eyebrow">Learn more</p>
          <h2 className="heading-2">Related guides</h2>
        </div>
        <Link
          href="/guides/"
          className="inline-flex items-center gap-1.5 rounded-full border border-navy-200 bg-white px-4 py-2 text-sm font-semibold text-brand-600 transition-colors hover:border-brand-300 hover:bg-brand-50"
        >
          View all guides <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {guides.map((guide) => (
          <div
            key={guide.slug}
            className="card card-interactive group relative flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="icon-tile transition-colors group-hover:bg-brand-500 group-hover:text-white group-hover:ring-brand-500">
                  <BookOpen className="h-4.5 w-4.5" />
                </div>
                <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-600">
                  {guide.readTime}
                </span>
              </div>
              <div>
                <span className="block text-xs font-semibold uppercase tracking-[0.1em] text-brand-500">
                  {guide.category}
                </span>
                <h3 className="heading-3 mt-1 transition-colors group-hover:text-brand-600">
                  <Link
                    href={`/guides/${guide.slug}/`}
                    className="after:absolute after:inset-0"
                    onClick={() => trackRelatedGuideClick(toolSlug, guide.slug)}
                  >
                    {guide.title}
                  </Link>
                </h3>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-navy-500">
                  {guide.description}
                </p>
              </div>
            </div>
            <div className="mt-5 flex items-center text-sm font-semibold text-brand-500 transition-transform group-hover:translate-x-1">
              <span>Read guide</span>
              <ArrowRight className="ml-1.5 h-4 w-4" aria-hidden="true" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
