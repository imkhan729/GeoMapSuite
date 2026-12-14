import React from 'react';
import { ShieldCheck, Lock, Sparkles, Database } from 'lucide-react';

interface TrustStripProps {
  dataSource?: string;
  accuracyMode?: string;
}

export function TrustStrip({
  dataSource = 'WGS84 Datum / OpenStreetMap',
  accuracyMode = 'Ellipsoidal Geodesic',
}: TrustStripProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 py-2 text-[11px] sm:text-xs text-navy-600 font-medium">
      <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-brand-600 border border-brand-200">
        <Sparkles className="h-3 w-3 text-brand-500" />
        <span>100% Free &amp; Private</span>
      </div>
      <div className="inline-flex items-center gap-1.5 rounded-full bg-navy-50 px-3 py-1 text-navy-600 border border-navy-200">
        <Lock className="h-3 w-3 text-navy-500" />
        <span>Client-Side Execution</span>
      </div>
      <div className="inline-flex items-center gap-1.5 rounded-full bg-navy-50 px-3 py-1 text-navy-600 border border-navy-200">
        <Database className="h-3 w-3 text-navy-500" />
        <span>Data: {dataSource}</span>
      </div>
      <div className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-navy-50 px-3 py-1 text-navy-600 border border-navy-200">
        <ShieldCheck className="h-3 w-3 text-brand-500" />
        <span>Accuracy: {accuracyMode}</span>
      </div>
    </div>
  );
}
