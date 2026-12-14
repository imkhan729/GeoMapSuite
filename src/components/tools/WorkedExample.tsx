import React from 'react';
import { Calculator, Check, Lightbulb } from 'lucide-react';

export interface WorkedExampleProps {
  title: string;
  scenario: string;
  inputs: { label: string; value: string }[];
  steps: string[];
  output: { label: string; value: string }[];
  explanation: string;
}

function ValueList({ items, tone }: { items: { label: string; value: string }[]; tone: 'plain' | 'accent' }) {
  return (
    <dl className="divide-y divide-navy-100">
      {items.map((item, idx) => (
        <div key={idx} className="flex items-baseline justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
          <dt className={`text-sm ${tone === 'accent' ? 'font-medium text-brand-600' : 'text-navy-500'}`}>{item.label}</dt>
          <dd className={`min-w-0 text-right font-mono [overflow-wrap:anywhere] text-sm text-navy-900 ${tone === 'accent' ? 'font-bold' : 'font-semibold'}`}>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function WorkedExample({ title, scenario, inputs, steps, output, explanation }: WorkedExampleProps) {
  return (
    <article className="card space-y-6 sm:p-8">
      <header className="flex items-start gap-4">
        <span className="icon-tile">
          <Calculator className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="space-y-1.5">
          <p className="eyebrow">Worked example</p>
          <h3 className="font-display text-xl font-bold leading-snug text-navy-900">{title}</h3>
        </div>
      </header>

      <p className="body-copy">{scenario}</p>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="card-soft">
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-[0.1em] text-navy-500">Inputs</h4>
          <ValueList items={inputs} tone="plain" />
        </div>
        <div className="card-accent">
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-[0.1em] text-brand-600">Result</h4>
          <ValueList items={output} tone="accent" />
        </div>
      </div>

      <div className="space-y-3">
        <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-navy-500">Step by step</h4>
        <ol className="space-y-2.5">
          {steps.map((step, idx) => (
            <li key={idx} className="flex items-start gap-3">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-500 ring-1 ring-brand-100">
                <Check className="h-3 w-3" aria-hidden="true" />
              </span>
              <span className="body-copy-sm min-w-0 [overflow-wrap:anywhere]">{step}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="flex items-start gap-3 rounded-xl border-l-4 border-accent-gold bg-amber-50/60 px-4 py-3.5">
        <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-accent-gold" aria-hidden="true" />
        <p className="body-copy-sm min-w-0 text-navy-700 [overflow-wrap:anywhere]">
          <strong className="font-semibold text-navy-900">Takeaway: </strong>
          {explanation}
        </p>
      </div>
    </article>
  );
}
