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
    <section className="my-10" aria-label="Related guides">
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-serif text-lg font-semibold text-[#1a1a18]">
          Related Guides
        </h3>
        <Link
          href="/guides/"
          className="text-xs font-semibold text-[#2a6e4e] hover:text-[#235c41] flex items-center gap-1 transition-colors"
        >
          View all guides <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {guides.map((guide) => (
          <div
            key={guide.slug}
            className="group relative flex flex-col justify-between rounded-2xl border border-[#e8e6e1] bg-white p-5 transition-all hover:border-[#2a6e4e] hover:shadow-md"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f4f8f5] text-[#2a6e4e] group-hover:bg-[#2a6e4e] group-hover:text-white transition-colors">
                  <BookOpen className="h-4.5 w-4.5" />
                </div>
                <span className="px-2.5 py-0.5 text-[10px] font-semibold rounded-full bg-[#f4f8f5] text-[#235c41] border border-[#c7ded2]">
                  {guide.readTime}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#2a6e4e] block">
                  {guide.category}
                </span>
                <h4 className="text-sm font-bold text-[#1a1a18] group-hover:text-[#2a6e4e] transition-colors leading-snug mt-0.5">
                  <Link
                    href={`/guides/${guide.slug}/`}
                    className="after:absolute after:inset-0"
                    onClick={() => trackRelatedGuideClick(toolSlug, guide.slug)}
                  >
                    {guide.title}
                  </Link>
                </h4>
                <p className="text-xs text-[#6b6860] mt-1.5 line-clamp-2 leading-relaxed">
                  {guide.description}
                </p>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-[#f0eee8] flex items-center text-[11px] font-semibold text-[#2a6e4e] group-hover:translate-x-0.5 transition-transform">
              <span>Read guide</span>
              <ArrowRight className="h-3 w-3 ml-1" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
