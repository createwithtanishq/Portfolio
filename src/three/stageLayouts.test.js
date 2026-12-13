import { describe, expect, it } from 'vitest';
import { stages } from '../data/stages.js';
import { buildStage } from './stageLayouts.js';

const finite = (v) => v.every((n) => Number.isFinite(n));

describe('case-study stages', () => {
  it('every stage builds, with finite start and end positions for every piece', () => {
    for (const [id, stage] of Object.entries(stages)) {
      const { tokens, fixtures } = buildStage(stage, Number(id));
      expect(tokens.length, `stage ${id}`).toBeGreaterThan(0);
      for (const t of tokens) {
        expect(finite(t.start) && finite(t.end) && finite(t.rotStart) && finite(t.rotEnd), `stage ${id}`).toBe(true);
        expect(t.end[1], `stage ${id} piece below the floor`).toBeGreaterThan(0);
        expect(Math.abs(t.end[0]), `stage ${id} piece off the stage`).toBeLessThan(4.6);
      }
      for (const f of fixtures) expect(finite(f.size) && finite(f.pos)).toBe(true);
    }
  });

  it('shows the published counts', () => {
    expect(buildStage(stages[9], 9).tokens.length).toBe(107); // Hackabury: 107 students
    expect(stages[9].layout.heights.length).toBe(29); // in 29 teams
    expect(buildStage(stages[4], 4).tokens.length).toBe(22); // 22 degrees
    expect(buildStage(stages[10], 10).tokens.length).toBe(53); // 53 titles
    expect(stages[1].layout.count).toBe(6); // six pillars
    expect(stages[7].layout.count).toBe(4); // four principles
    expect(stages[3].layout.count).toBe(3); // three core conditions
  });

  it('is deterministic, so the still and the 3D agree', () => {
    expect(buildStage(stages[9], 9)).toEqual(buildStage(stages[9], 9));
  });

  it('flags every layout that assumes something on the page', () => {
    for (const id of [9, 2, 13, 12, 11]) expect(stages[id].note, `stage ${id}`).toBeTruthy();
  });
});
