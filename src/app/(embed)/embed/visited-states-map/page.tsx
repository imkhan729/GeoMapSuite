import type { Metadata } from 'next';
import { UsStateMapEditor } from '@/features/tools/cartography/UsStateMapEditor';
import { EmbedFooter } from '@/components/embed/EmbedFooter';
import { EMBED_TOOLS } from '@/lib/embed';

export const metadata: Metadata = {
  title: EMBED_TOOLS['visited-states-map'].title,
  description: 'Embeddable visited-states map. Click states to mark visited or want-to-visit.',
  robots: { index: false, follow: true },
};

export default function VisitedStatesEmbedPage() {
  return (
    <main>
      <UsStateMapEditor variant="visited" embed />
      <EmbedFooter slug="visited-states-map" />
    </main>
  );
}
