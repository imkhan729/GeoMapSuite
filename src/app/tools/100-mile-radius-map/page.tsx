import { Metadata } from 'next';
import { getRadiusPreset } from '@/components/maps/radius-presets';
import { RadiusPresetPage, buildRadiusPresetMetadata } from '@/components/maps/RadiusPresetPage';

const preset = getRadiusPreset('100-mile-radius-map');

export const metadata: Metadata = buildRadiusPresetMetadata(preset);

export default function Page() {
  return <RadiusPresetPage preset={preset} />;
}
