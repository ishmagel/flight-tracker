import { describe, it, expect } from 'vitest';
import { keyFromHash, needsKey, withKey } from './feedKey';

describe('feed key helpers', () => {
  it('reads the key from the hash', () => {
    expect(keyFromHash('#key=abc123')).toBe('abc123');
    expect(keyFromHash('#x=1&key=abc')).toBe('abc');
    expect(keyFromHash('#key=')).toBeNull();
    expect(keyFromHash('')).toBeNull();
    expect(keyFromHash(undefined)).toBeNull();
  });

  it('only the friends feed needs a key', () => {
    expect(needsKey('wss://w.example/?feed=friends')).toBe(true);
    expect(needsKey('wss://w.example/')).toBe(false);
    expect(needsKey('wss://w.example/?venue=107565')).toBe(false);
    expect(needsKey('not a url')).toBe(false);
  });

  it('adds the key as a query parameter, keeping the feed parameter', () => {
    const u = new URL(withKey('wss://w.example/?feed=friends', 'a b&c'));
    expect(u.searchParams.get('feed')).toBe('friends');
    expect(u.searchParams.get('key')).toBe('a b&c');
  });
});
