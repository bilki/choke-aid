import manifest from '../data/audio-manifest.json';
import type { Country } from '../domain/countries';
import type { ProtocolAgeGroup } from '../data/schema';

interface Manifest {
  voices: Record<string, { voice: string; attribution: string | null }>;
  nodes: Record<string, Record<string, Record<string, string>>>;
}

const m = manifest as Manifest;

/** URL of the bundled clip for a node, or null when there is none. */
export function clipUrl(
  country: Country,
  group: ProtocolAgeGroup,
  nodeId: string,
  baseUrl: string = import.meta.env.BASE_URL,
): string | null {
  const key = m.nodes[country]?.[group]?.[nodeId];
  if (!key) return null;
  const base = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  return `${base}audio/${key}.mp3`;
}

/** Credit lines the licenses of the bundled voices require. */
export function voiceAttributions(): string[] {
  return Object.values(m.voices)
    .map((v) => v.attribution)
    .filter((a): a is string => !!a);
}
