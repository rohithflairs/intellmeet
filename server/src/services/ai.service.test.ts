import { describe, it, expect } from 'vitest';
import { localSummarize } from './ai.service';

const TRANSCRIPT =
  'Welcome to the Q3 planning meeting. We reviewed the roadmap and aligned on priorities. ' +
  'Aarav will prepare the deployment plan by Friday. Priya needs to review the new API design. ' +
  'We agreed to ship the real-time feature next sprint.';

describe('localSummarize (deterministic AI fallback)', () => {
  it('produces a non-empty summary using the local provider', () => {
    const result = localSummarize(TRANSCRIPT, ['Aarav Sharma', 'Priya Nair']);
    expect(result.provider).toBe('local');
    expect(result.summary.length).toBeGreaterThan(10);
    expect(result.keyPoints.length).toBeGreaterThan(0);
  });

  it('extracts action items and detects assignees', () => {
    const result = localSummarize(TRANSCRIPT, ['Aarav Sharma', 'Priya Nair']);
    expect(result.actionItems.length).toBeGreaterThanOrEqual(2);
    const assignees = result.actionItems.map((a) => a.assignee);
    expect(assignees).toContain('Aarav Sharma');
  });

  it('handles an empty transcript gracefully', () => {
    const result = localSummarize('', []);
    expect(result.actionItems).toEqual([]);
    expect(result.summary).toBeTruthy();
  });
});
