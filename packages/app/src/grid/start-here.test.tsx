// @vitest-environment jsdom
import { defaultSegmentMap, type SegmentSummary } from '@rfm-matrix/core';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { StartHere } from './StartHere';

afterEach(cleanup);

/** Every default segment, empty unless a count is given. */
const summaries = (counts: Record<string, number>): SegmentSummary[] =>
  defaultSegmentMap.segments.map((s) => ({
    id: s.id,
    name: s.name,
    customers: counts[s.id] ?? 0,
    revenue: 0,
    customerShare: 0,
    revenueShare: counts[s.id] ? 0.065 : 0,
  }));

const show = (counts: Record<string, number>, exportSegment = vi.fn(async () => {})) => {
  const onOpen = vi.fn();
  render(
    <StartHere
      segments={defaultSegmentMap.segments}
      summaries={summaries(counts)}
      onOpen={onOpen}
      onExport={exportSegment}
    />,
  );
  return { onOpen, exportSegment };
};
const cards = () => screen.queryAllByRole('heading', { level: 3 }).map((h) => h.textContent);
const all = { 'cant-lose-them': 2, 'at-risk': 20, 'about-to-sleep': 180, 'need-attention': 11 };

describe('Start here', () => {
  it('shows the three most urgent segments, most urgent first', () => {
    show(all);
    expect(cards()).toEqual(["Can't lose them", 'At risk', 'About to sleep']);
    expect(screen.getByText('20 customers')).toBeTruthy();
    expect(screen.getByText('A personal win-back: ask what changed and offer help.')).toBeTruthy();
  });

  it('skips empty segments and moves the next one up', () => {
    show({ ...all, 'cant-lose-them': 0 });
    expect(cards()).toEqual(['At risk', 'About to sleep', 'Need attention']);
  });

  it('is not there when none of them has a customer', () => {
    show({ champions: 5 });
    expect(screen.queryByRole('heading', { name: 'Start here' })).toBeNull();
  });

  it('opens and exports the segment on its card', async () => {
    const { onOpen, exportSegment } = show(all);
    fireEvent.click(screen.getByRole('button', { name: 'View At risk' }));
    expect(onOpen).toHaveBeenCalledWith('at-risk');
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Export At risk' })));
    expect(exportSegment).toHaveBeenCalledWith('at-risk', 'At risk');
  });

  it('says so when an export fails', async () => {
    show(
      all,
      vi.fn(async () => Promise.reject(new Error('Worker stopped'))),
    );
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Export At risk' })));
    expect(screen.getByRole('alert').textContent).toContain('Worker stopped');
  });
});
