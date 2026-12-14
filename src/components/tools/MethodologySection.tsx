import React from 'react';
import { BookOpen, AlertTriangle, ExternalLink, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export interface MethodologySectionProps {
  formulaTitle: string;
  formulaDescription: string;
  mathFormula?: string;
  datum: string;
  precision: string;
  limitations: string[];
  sources: { name: string; url: string; note?: string }[];
}

export function MethodologySection({
  formulaTitle,
  formulaDescription,
  mathFormula,
  datum,
  precision,
  limitations,
  sources,
}: MethodologySectionProps) {
  return (
    <section className="space-y-6">
      <div className="section-head">
        <p className="eyebrow">
          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" /> Methodology
        </p>
        <h2 className="heading-2">How the calculation works</h2>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <div className="card space-y-3 lg:col-span-3">
          <h3 className="heading-3">{formulaTitle}</h3>
          <p className="body-copy-sm">{formulaDescription}</p>
          {mathFormula && (
            <pre className="overflow-x-auto rounded-xl bg-navy-900 px-4 py-3.5 font-mono text-[13px] leading-relaxed text-brand-200">
              <code>{mathFormula}</code>
            </pre>
          )}
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-2 lg:grid-cols-1">
          <div className="card-soft space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-navy-500">Datum &amp; reference frame</p>
            <p className="font-mono text-sm leading-relaxed text-navy-800">{datum}</p>
          </div>
          <div className="card-soft space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-navy-500">Precision</p>
            <p className="font-mono text-sm leading-relaxed text-navy-800">{precision}</p>
          </div>
        </div>
      </div>

      {limitations && limitations.length > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-5 sm:p-6">
          <h3 className="mb-3 flex items-center gap-2 font-display text-base font-semibold text-navy-900">
            <AlertTriangle className="h-4 w-4 text-amber-600" aria-hidden="true" />
            Limitations to keep in mind
          </h3>
          <ul className="grid grid-cols-1 gap-x-8 gap-y-2 md:grid-cols-2">
            {limitations.map((lim, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" aria-hidden="true" />
                <span className="body-copy-sm">{lim}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {sources && sources.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-navy-500">Sources &amp; standards</h3>
          <div className="flex flex-wrap gap-2">
            {sources.map((src, idx) => (
              <a
                key={idx}
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="chip transition-colors hover:border-brand-300 hover:text-brand-600"
              >
                {src.name}
                <ExternalLink className="h-3 w-3 opacity-60" aria-hidden="true" />
              </a>
            ))}
            <Link href="/blog/" className="chip border-brand-200 bg-brand-50 font-semibold text-brand-600 hover:bg-brand-100">
              Geospatial blog <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
