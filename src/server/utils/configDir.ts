import { isAbsolute } from 'node:path';

/**
 * Default directory for the database and generated WireGuard configs
 */
const DEFAULT_CONFIG_DIR = '/etc/wireguard';

export function parseConfigDir(value: string | undefined): string {
  if (!value) {
    return DEFAULT_CONFIG_DIR;
  }

  if (!isAbsolute(value)) {
    throw new Error(`WG_CONFIG_DIR must be an absolute path: ${value}`);
  }

  return value.replace(/\/+$/, '') || '/';
}

/**
 * Kept free of other imports so the CLI can use it without loading the
 * server config (which requires `PORT`).
 */
export const WG_CONFIG_DIR = parseConfigDir(process.env.WG_CONFIG_DIR);
export const WG_DB_URL = `file:${WG_CONFIG_DIR}/wg-easy.db`;

/**
 * Argument for `wg-quick`: it only looks up bare interface names in
 * /etc/wireguard, so a custom directory needs the full config path.
 */
export function wgQuickConfig(
  infName: string,
  configDir: string = WG_CONFIG_DIR
): string {
  return configDir === DEFAULT_CONFIG_DIR
    ? infName
    : `${configDir}/${infName}.conf`;
}
