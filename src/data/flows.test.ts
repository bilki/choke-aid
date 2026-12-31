import { renderAll } from '../../scripts/generate-flows.mjs';
import { protocolEntries } from './loader';

const committed = import.meta.glob('../../docs/flows/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>;

describe('docs/flows', () => {
  it('committed Mermaid diagrams match the protocol JSON (run npm run docs:flows)', () => {
    const files = protocolEntries.flatMap((e) =>
      e.result.success ? [e.result.data] : [],
    );
    const expected = renderAll(files);
    const actual = Object.fromEntries(
      Object.entries(committed).map(([path, content]) => [
        path.split('/').pop() as string,
        content,
      ]),
    );
    expect(Object.keys(actual).sort()).toEqual(Object.keys(expected).sort());
    for (const [name, content] of Object.entries(expected)) {
      expect(actual[name], name).toBe(content);
    }
  });
});
