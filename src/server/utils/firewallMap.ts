import { containsCidr, normalizeCidr } from 'cidr-tools';
import { isIPv6 } from 'is-ip';
import { createDebug } from 'obug';

import {
  type FirewallEntrySource,
  type ParsedEntry,
  effectiveFirewallEntries,
  parseFirewallEntry,
} from '#server/utils/firewall';
import type { ClientType } from '#db/repositories/client/types';

const MAP_DEBUG = createDebug('FirewallMap');

export type FirewallMapClient = Pick<
  ClientType,
  | 'id'
  | 'name'
  | 'enabled'
  | 'ipv4Address'
  | 'ipv6Address'
  | 'publicKey'
  | 'allowedIps'
  | 'firewallIps'
> & { latestHandshakeAt: Date | null };

export type FirewallMapInput = {
  firewallEnabled: boolean;
  enableIpv6: boolean;
  ipv4Cidr: string;
  ipv6Cidr: string;
  defaultAllowedIps: string[];
  clients: FirewallMapClient[];
};

export type FirewallPort = {
  port: number;
  proto: NonNullable<ParsedEntry['proto']>;
};

export type FirewallPeer = Omit<
  FirewallMapClient,
  'allowedIps' | 'firewallIps'
> & {
  /** Entries that are turned into ACCEPT rules */
  entries: string[];
  source: FirewallEntrySource;
  /** Entries the firewall cannot parse */
  invalid: string[];
};

export type FirewallNetwork = {
  /** `internet` for /0 entries, otherwise the normalized CIDR */
  id: string;
  internet: boolean;
  cidrs: string[];
};

type Access = {
  from: number;
  /** Any port and protocol is allowed */
  all: boolean;
  /** Allowed ports when `all` is false */
  ports: FirewallPort[];
  /** Entries that produced this link */
  via: string[];
};

export type FirewallLink =
  | (Access & {
      kind: 'peer';
      to: number;
      /**
       * Whether answers from the target pass the target's own rules.
       * Without a conntrack rule a reply is filtered like any other packet.
       */
      replies: boolean;
    })
  | (Access & { kind: 'network'; to: string });

export type FirewallMap = {
  firewallEnabled: boolean;
  enableIpv6: boolean;
  ipv4Cidr: string;
  ipv6Cidr: string;
  peers: FirewallPeer[];
  networks: FirewallNetwork[];
  links: FirewallLink[];
};

type Rule = ParsedEntry & { raw: string; ipv6: boolean };

function isEnforced(rule: Rule, enableIpv6: boolean) {
  return enableIpv6 || !rule.ipv6;
}

function parseRules(entries: string[], enableIpv6: boolean) {
  const rules: Rule[] = [];
  const invalid: string[] = [];
  for (const raw of entries) {
    try {
      const parsed = parseFirewallEntry(raw);
      const ipv6 = isIPv6(parsed.ip.split('/')[0] ?? parsed.ip);
      const rule = { ...parsed, raw, ipv6 };
      if (isEnforced(rule, enableIpv6)) {
        rules.push(rule);
      }
    } catch {
      MAP_DEBUG(`Ignoring invalid firewall entry "${raw}"`);
      invalid.push(raw);
    }
  }
  return { rules, invalid };
}

function covers(rule: Rule, address: string | null) {
  if (!address || isIPv6(address) !== rule.ipv6) {
    return false;
  }
  try {
    return containsCidr(rule.ip, address);
  } catch {
    return false;
  }
}

function coversPeer(rule: Rule, peer: FirewallMapClient) {
  return covers(rule, peer.ipv4Address) || covers(rule, peer.ipv6Address);
}

function toAccess(from: number, matching: Rule[]): Access {
  const all = matching.some((rule) => rule.port === undefined);
  const ports: FirewallPort[] = [];
  if (!all) {
    for (const rule of matching) {
      const port = { port: rule.port!, proto: rule.proto ?? 'both' };
      if (!ports.some((p) => p.port === port.port && p.proto === port.proto)) {
        ports.push(port);
      }
    }
  }
  return { from, all, ports, via: matching.map((rule) => rule.raw) };
}

function networkId(rule: Rule) {
  return rule.ip.endsWith('/0') ? 'internet' : normalizeCidr(rule.ip);
}

function isOutside(rule: Rule, input: FirewallMapInput) {
  const subnet = rule.ipv6 ? input.ipv6Cidr : input.ipv4Cidr;
  try {
    return !containsCidr(subnet, rule.ip);
  } catch {
    return true;
  }
}

/**
 * Resolve the per-client ACCEPT entries into a graph of who can open
 * connections to whom. Mirrors the rules built by `firewall.rebuildRules`.
 */
export function buildFirewallMap(input: FirewallMapInput): FirewallMap {
  const parsed = new Map(
    input.clients.map((client) => {
      const effective = effectiveFirewallEntries(
        client,
        input.defaultAllowedIps
      );
      return [
        client.id,
        { ...effective, ...parseRules(effective.entries, input.enableIpv6) },
      ];
    })
  );
  const rulesOf = (client: FirewallMapClient) => parsed.get(client.id)!.rules;
  const active = input.clients.filter((client) => client.enabled);

  const links: FirewallLink[] = [];
  const networks = new Map<string, FirewallNetwork>();

  for (const from of active) {
    for (const to of active) {
      if (to.id === from.id) continue;
      const matching = rulesOf(from).filter((rule) => coversPeer(rule, to));
      if (matching.length === 0) continue;
      const replies = rulesOf(to).some(
        (rule) => rule.port === undefined && coversPeer(rule, from)
      );
      links.push({
        kind: 'peer',
        to: to.id,
        replies,
        ...toAccess(from.id, matching),
      });
    }

    const byNetwork = new Map<string, Rule[]>();
    for (const rule of rulesOf(from).filter((r) => isOutside(r, input))) {
      const id = networkId(rule);
      byNetwork.set(id, [...(byNetwork.get(id) ?? []), rule]);
      const network = networks.get(id) ?? {
        id,
        internet: id === 'internet',
        cidrs: [],
      };
      const cidr = rule.ip.endsWith('/0') ? rule.ip : id;
      if (!network.cidrs.includes(cidr)) network.cidrs.push(cidr);
      networks.set(id, network);
    }
    for (const [id, matching] of byNetwork) {
      links.push({ kind: 'network', to: id, ...toAccess(from.id, matching) });
    }
  }

  // Copy fields explicitly: callers may pass richer client objects.
  const peers: FirewallPeer[] = input.clients.map((client) => {
    const { entries, source, invalid } = parsed.get(client.id)!;
    return {
      id: client.id,
      name: client.name,
      enabled: client.enabled,
      ipv4Address: client.ipv4Address,
      ipv6Address: client.ipv6Address,
      publicKey: client.publicKey,
      latestHandshakeAt: client.latestHandshakeAt,
      entries,
      source,
      invalid,
    };
  });

  MAP_DEBUG(
    `Built firewall map: ${peers.length} peers, ${networks.size} networks, ${links.length} links`
  );

  return {
    firewallEnabled: input.firewallEnabled,
    enableIpv6: input.enableIpv6,
    ipv4Cidr: input.ipv4Cidr,
    ipv6Cidr: input.ipv6Cidr,
    peers,
    networks: [...networks.values()],
    links,
  };
}
