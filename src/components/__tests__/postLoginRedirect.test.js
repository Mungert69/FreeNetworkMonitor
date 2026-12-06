import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getSafeRedirect, setPostLoginRedirect, takePostLoginRedirect } from '../postLoginRedirect';

describe('postLoginRedirect', () => {
  beforeEach(() => {
    sessionStorage.clear();
    vi.useRealTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('accepts same-site relative paths', () => {
    expect(getSafeRedirect('/dashboard?initView=profile&section=byok'))
      .toBe('/dashboard?initView=profile&section=byok');
  });

  it('rejects absolute, protocol-relative, and backslash redirects', () => {
    expect(getSafeRedirect('https://example.com')).toBeNull();
    expect(getSafeRedirect('//example.com')).toBeNull();
    expect(getSafeRedirect('/\\example.com')).toBeNull();
    expect(getSafeRedirect(null)).toBeNull();
  });

  it('round-trips a redirect and removes it', () => {
    setPostLoginRedirect('/dashboard?initViewSub=true');

    expect(takePostLoginRedirect()).toBe('/dashboard?initViewSub=true');
    expect(takePostLoginRedirect()).toBeNull();
  });

  it('expires redirects after one hour', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
    setPostLoginRedirect('/dashboard?initView=profile&section=byok');

    vi.setSystemTime(new Date('2026-01-01T01:00:01Z'));

    expect(takePostLoginRedirect()).toBeNull();
  });
});
