import { describe, expect, test } from 'vitest';

import { parseConfigDir, wgQuickConfig } from '#server/utils/configDir';

describe('parseConfigDir', () => {
  test('defaults to /etc/wireguard', () => {
    expect(parseConfigDir(undefined)).toBe('/etc/wireguard');
    expect(parseConfigDir('')).toBe('/etc/wireguard');
  });

  test('accepts an absolute directory and drops trailing slashes', () => {
    expect(parseConfigDir('/srv/wg')).toBe('/srv/wg');
    expect(parseConfigDir('/srv/wg/')).toBe('/srv/wg');
  });

  test('rejects relative paths', () => {
    expect(() => parseConfigDir('data/wg')).toThrow(/absolute/);
  });
});

describe('wgQuickConfig', () => {
  test('passes the bare interface name for the default directory', () => {
    expect(wgQuickConfig('wg0', '/etc/wireguard')).toBe('wg0');
  });

  test('passes the config file path for a custom directory', () => {
    expect(wgQuickConfig('wg0', '/srv/wg')).toBe('/srv/wg/wg0.conf');
  });
});
