// Regression for GHSA-2m3w-6mh6-8j3w: Papa Parse before 5.7.1 rescanned the whole buffer for a
// delimiter after every quoted row, so a one-column quoted file froze the tab.
import { describe, expect, it } from 'vitest';
import { streamCsv } from './csv-stream';

describe('streamCsv with a hostile file', () => {
  it('reads one quoted column with no delimiters in linear time', async () => {
    const rows = 400_000;
    let read = 0;
    const started = performance.now();
    await streamCsv(
      `id\n${'"x"\n'.repeat(rows)}`,
      {
        onHeader: () => {},
        onRows: (chunk) => {
          read += chunk.length;
        },
      },
      { delimiter: ',' },
    );
    expect(read).toBe(rows);
    // About 0.1 s when linear, tens of seconds when quadratic.
    expect(performance.now() - started).toBeLessThan(3000);
  }, 120_000);
});
