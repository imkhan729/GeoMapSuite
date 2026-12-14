import React from 'react';
import Link from 'next/link';
import { Compass, ArrowRight } from 'lucide-react';
import { getToolBySlug, getAllTools } from '@/lib/tools/registry';

export function RelatedTools({ toolSlugs }: { toolSlugs: string[] }) {
  const tools = toolSlugs.map((slug) => getToolBySlug(slug)).filter(Boolean);

  if (tools.length === 0) return null;

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="section-head">
          <p className="eyebrow">Keep exploring</p>
          <h2 className="heading-2">Related tools</h2>
        </div>
        <Link
          href="/tools/"
          className="inline-flex items-center gap-1.5 rounded-full border border-navy-200 bg-white px-4 py-2 text-sm font-semibold text-brand-600 transition-colors hover:border-brand-300 hover:bg-brand-50"
        >
          View all {getAllTools().length} tools <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tools.map((tool) => (
          <div
            key={tool!.slug}
            className="card card-interactive group relative flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="icon-tile transition-colors group-hover:bg-brand-500 group-hover:text-white group-hover:ring-brand-500">
                  <Compass className="h-4.5 w-4.5" />
                </div>
                {tool!.badge && (
                  <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-600">
                    {tool!.badge}
                  </span>
                )}
              </div>
              <div>
                <h3 className="heading-3 transition-colors group-hover:text-brand-600">
                  <Link href={`/tools/${tool!.slug}/`} className="after:absolute after:inset-0">
                    {tool!.name}
                  </Link>
                </h3>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-navy-500">
                  {tool!.description}
                </p>
              </div>
            </div>
            <div className="mt-5 flex items-center text-sm font-semibold text-brand-500 transition-transform group-hover:translate-x-1">
              <span>Open tool</span>
              <ArrowRight className="ml-1.5 h-4 w-4" aria-hidden="true" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
