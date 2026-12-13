import type { Metadata } from 'next';
import { RadiusCircleView } from '@/features/tools/radius/RadiusCircleView';
import { EmbedFooter } from '@/components/embed/EmbedFooter';
import { EMBED_TOOLS } from '@/lib/embed';

export const metadata: Metadata = {
  title: EMBED_TOOLS['radius-circle'].title,
  description: 'Embeddable radius circle map with exact area. Configure with lat, lng, radius and unit URL parameters.',
  robots: { index: false, follow: true },
};

export default function RadiusCircleEmbedPage() {
  return (
    <main>
      <RadiusCircleView embed />
      <EmbedFooter slug="radius-circle" />
    </main>
  );
}
