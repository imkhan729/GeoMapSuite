'use client';

import React from 'react';
import { Printer } from 'lucide-react';

export function PrintButton({ label = 'Print this worksheet' }: { label?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="print-hidden inline-flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-600"
    >
      <Printer className="h-4 w-4" />
      {label}
    </button>
  );
}
