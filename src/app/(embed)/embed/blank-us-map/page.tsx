import type { Metadata } from 'next';
import { BlankUsMapEmbed } from '@/components/embed/BlankUsMapEmbed';
import { EmbedFooter } from '@/components/embed/EmbedFooter';
import { EMBED_TOOLS } from '@/lib/embed';

export const metadata: Metadata = {
  title: EMBED_TOOLS['blank-us-map'].title,
  description: 'Embeddable blank US map preview with print and SVG download. Public domain (CC0).',
  robots: { index: false, follow: true },
};

export default function BlankUsMapEmbedPage() {
  return (
    <main>
      <BlankUsMapEmbed />
      <EmbedFooter slug="blank-us-map" />
    </main>
  );
}
