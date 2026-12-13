import { describe, expect, it } from 'vitest';
import { samples } from './samples.js';
import { sampleIndex, sampleCount, sampleTitle } from './samples-index.js';

describe('sample index', () => {
  it('lists every sample with the same id, service and title as samples.js', () => {
    expect(sampleIndex).toEqual(samples.map(({ id, service, title }) => ({ id, service, title })));
  });
  it('counts samples per service and finds titles by id', () => {
    const service = samples[0].service;
    expect(sampleCount(service)).toBe(samples.filter((s) => s.service === service).length);
    expect(sampleTitle(samples[0].id)?.title).toBe(samples[0].title);
    expect(sampleTitle('no-such-sample')).toBeNull();
  });
});
