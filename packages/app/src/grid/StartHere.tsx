// "Start here": the segments to act on first, above the grid (APP_FLOW "RFM grid"). A fixed
// order of urgency, not a score: valuable customers who have gone quiet come before the rest.
import type { Segment, SegmentSummary } from '@rfm-matrix/core';
import { useState } from 'react';
import { Button } from '../components/Button';
import { Notice } from '../components/Notice';
import { plural } from '../screens/plural';
import { familyOf } from './families';

const urgency = ['cant-lose-them', 'at-risk', 'about-to-sleep', 'need-attention'];
const shownCards = 3;

type Props = {
  segments: Segment[];
  summaries: SegmentSummary[];
  onOpen(segmentId: string): void;
  onExport(segmentId: string, segmentName: string): Promise<void>;
};

export function StartHere({ segments, summaries, onOpen, onExport }: Props) {
  const [exporting, setExporting] = useState<string | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const cards = urgency
    .flatMap((id) => {
      const segment = segments.find((s) => s.id === id);
      const summary = summaries.find((s) => s.id === id);
      return segment && summary && summary.customers > 0 ? [{ segment, summary }] : [];
    })
    .slice(0, shownCards);
  if (cards.length === 0) return null;

  async function run({ id, name }: Segment) {
    setExporting(id);
    setFailed(null);
    try {
      await onExport(id, name);
    } catch (error) {
      setFailed(error instanceof Error ? error.message : String(error));
    } finally {
      setExporting(null);
    }
  }

  return (
    <section aria-labelledby="start-here" className="flex flex-col gap-3">
      {/* Not the screen's heading: focus moving to this view goes to the store's name. */}
      <h2 id="start-here" data-panel-heading className="text-section font-semibold">
        Start here
      </h2>
      {failed && (
        <Notice tone="error" title="Export failed">
          {failed}
        </Notice>
      )}
      <ul className="grid gap-3 md:grid-cols-3">
        {cards.map(({ segment, summary }, index) => {
          const family = familyOf(segment.id);
          return (
            <li
              key={segment.id}
              className="flex flex-col gap-2 rounded-panel border border-border bg-surface p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold">{segment.name}</h3>
                <span className={`rounded-full px-2 py-0.5 text-small ${family.pill}`}>
                  {family.name}
                </span>
              </div>
              <p className="text-small text-text-secondary">
                <span>{plural(summary.customers, 'customer')}</span> ·{' '}
                {(summary.revenueShare * 100).toFixed(1)}% of revenue
              </p>
              <p className="grow">{segment.suggestedAction}</p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <Button
                  variant={index === 0 ? 'primary' : 'secondary'}
                  disabled={exporting !== null}
                  loading={exporting === segment.id}
                  loadingLabel="Exporting…"
                  onClick={() => void run(segment)}
                >
                  Export {segment.name}
                </Button>
                <Button
                  variant="quiet"
                  aria-label={`View ${segment.name}`}
                  onClick={() => onOpen(segment.id)}
                >
                  View
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
