import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getToolBySlug, getAllTools } from '@/lib/tools/registry';
import { ToolThumb } from './ToolThumb';

export function RelatedTools({ toolSlugs }: { toolSlugs: string[] }) {
  const tools = toolSlugs.map((slug) => getToolBySlug(slug)).filter(Boolean);

  if (tools.length === 0) return null;

  return (
    <section className="my-10">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h3 className="text-h3 text-ink">Related tools</h3>
        <Link
          href="/tools/"
          className="inline-flex min-h-[44px] items-center gap-1 rounded-input px-2 text-caption font-bold text-brand transition-colors hover:text-brand-hover"
        >
          View all {getAllTools().length} tools
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tools.map((tool) => (
          <div
            key={tool!.slug}
            className="group relative flex flex-col overflow-hidden rounded-card border border-line bg-surface shadow-card transition-all hover:-translate-y-0.5 hover:border-brand hover:shadow-card-hover"
          >
            <ToolThumb slug={tool!.slug} category={tool!.category} className="block aspect-[16/7] w-full" />
            <div className="flex flex-1 flex-col p-4">
              <div className="flex items-start justify-between gap-2">
                <h4 className="text-card text-ink transition-colors group-hover:text-brand">
                  <Link href={`/tools/${tool!.slug}/`} className="after:absolute after:inset-0">
                    {tool!.name}
                  </Link>
                </h4>
                {tool!.badge && (
                  <span className="shrink-0 rounded-chip border border-line bg-brand-tint px-2 py-0.5 text-[10px] font-bold text-brand">
                    {tool!.badge}
                  </span>
                )}
              </div>
              <p className="mb-3 mt-1.5 line-clamp-2 text-caption text-ink-2">{tool!.description}</p>
              <div className="mt-auto flex items-center border-t border-line pt-3 text-[11px] font-bold text-brand">
                <span className="inline-flex items-center">
                  Open tool
                  <ArrowRight
                    className="ml-1 h-3 w-3 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
