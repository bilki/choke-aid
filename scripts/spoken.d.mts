export function deriveSpoken(
  text: string,
  note: string | undefined,
  country: string,
): string;

export interface SpokenUnit {
  id: string;
  text: string;
  note: string | undefined;
  holder: { spoken: string };
}

export function spokenUnits(node: { id: string; kind: string }): SpokenUnit[];
