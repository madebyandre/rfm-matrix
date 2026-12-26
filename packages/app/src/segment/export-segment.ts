// Export one segment as a CSV download, from its own screen or from the grid's "Start here".
import type { AnalysisSession } from '../analysis/analysis-client';
import { downloadFile } from '../components/download';
import { plural } from '../screens/plural';
import { exportFileName } from './customer-table';

/** Resolves to the confirmation to show: the file name and how many customers it holds. */
export async function exportSegmentFile(
  session: Pick<AnalysisSession, 'exportSegment'>,
  segment: { id: string; name: string },
  analysisDate: string,
): Promise<string> {
  const { file, rows } = await session.exportSegment(segment.id, segment.name);
  const name = exportFileName(segment.name, analysisDate);
  downloadFile(file, name);
  return `Exported ${name} · ${plural(rows, 'customer')}`;
}
