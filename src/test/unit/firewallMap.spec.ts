import { describe, expect, test, vi } from 'vitest';

import {
  type FirewallMapClient,
  type FirewallMapInput,
  buildFirewallMap,
} from '#server/utils/firewallMap';

vi.mock('#server/utils/cmd', () => ({
  exec: vi.fn().mockResolvedValue(''),
}));

let nextId = 1;

function peer(
  name: string,
  host: number,
  firewallIps: string[] | null,
  overrides: Partial<FirewallMapClient> = {}
): FirewallMapClient {
  return {
    id: nextId++,
    name,
    enabled: true,
    ipv4Address: `10.8.0.${host}`,
    ipv6Address: `fdcc:ad94:bacf:61a4::cafe:${host}`,
    publicKey: `key-${name}`,
    allowedIps: null,
    firewallIps,
    latestHandshakeAt: null,
    ...overrides,
  };
}

function input(
  clients: FirewallMapClient[],
  overrides: Partial<FirewallMapInput> = {}
): FirewallMapInput {
  return {
    firewallEnabled: true,
    enableIpv6: true,
    ipv4Cidr: '10.8.0.0/24',
    ipv6Cidr: 'fdcc:ad94:bacf:61a4::cafe:0/112',
    defaultAllowedIps: ['0.0.0.0/0', '::/0'],
    clients,
    ...overrides,
  };
}

function peerLink(
  map: ReturnType<typeof buildFirewallMap>,
  from: FirewallMapClient,
  to: FirewallMapClient
) {
  return map.links.find(
    (l) => l.kind === 'peer' && l.from === from.id && l.to === to.id
  );
}

describe('buildFirewallMap', () => {
  describe('effective rules', () => {
    test('uses firewallIps when set', () => {
      const a = peer('a', 2, ['10.8.0.3']);
      const map = buildFirewallMap(input([a]));
      expect(map.peers[0]).toMatchObject({
        entries: ['10.8.0.3'],
        source: 'firewallIps',
      });
    });

    test('falls back to the client allowedIps when firewallIps is empty', () => {
      const a = peer('a', 2, [], { allowedIps: ['10.8.0.0/24'] });
      const map = buildFirewallMap(input([a]));
      expect(map.peers[0]).toMatchObject({
        entries: ['10.8.0.0/24'],
        source: 'allowedIps',
      });
    });

    test('falls back to the global default allowed IPs last', () => {
      const a = peer('a', 2, null);
      const map = buildFirewallMap(input([a]));
      expect(map.peers[0]).toMatchObject({
        entries: ['0.0.0.0/0', '::/0'],
        source: 'default',
      });
    });

    test('reports invalid entries instead of throwing', () => {
      const a = peer('a', 2, ['10.8.0.3/tcp', '10.8.0.4']);
      const b = peer('b', 4, []);
      const map = buildFirewallMap(input([a, b]));
      expect(map.peers[0]?.invalid).toEqual(['10.8.0.3/tcp']);
      expect(peerLink(map, a, b)?.via).toEqual(['10.8.0.4']);
    });
  });

  describe('peer links', () => {
    test('a host entry gives full access to that peer only', () => {
      const a = peer('a', 2, ['10.8.0.3']);
      const b = peer('b', 3, ['10.8.0.2']);
      const c = peer('c', 4, ['10.8.0.2']);
      const map = buildFirewallMap(input([a, b, c]));
      expect(peerLink(map, a, b)).toMatchObject({
        all: true,
        ports: [],
        via: ['10.8.0.3'],
      });
      expect(peerLink(map, a, c)).toBeUndefined();
    });

    test('a subnet entry covers every peer in it but not the sender', () => {
      const a = peer('a', 2, ['10.8.0.0/24']);
      const b = peer('b', 3, []);
      const c = peer('c', 4, []);
      const map = buildFirewallMap(input([a, b, c]));
      expect(peerLink(map, a, b)?.all).toBe(true);
      expect(peerLink(map, a, c)?.all).toBe(true);
      expect(peerLink(map, a, a)).toBeUndefined();
    });

    test('0.0.0.0/0 also reaches every peer', () => {
      const a = peer('a', 2, ['0.0.0.0/0']);
      const b = peer('b', 3, []);
      const map = buildFirewallMap(input([a, b]));
      expect(peerLink(map, a, b)?.all).toBe(true);
    });

    test('port entries restrict the link to those ports', () => {
      const a = peer('a', 2, ['10.8.0.3:443/tcp', '10.8.0.3:53']);
      const b = peer('b', 3, ['10.8.0.2']);
      const map = buildFirewallMap(input([a, b]));
      expect(peerLink(map, a, b)).toMatchObject({
        all: false,
        ports: [
          { port: 443, proto: 'tcp' },
          { port: 53, proto: 'both' },
        ],
      });
    });

    test('a port-less entry wins over port entries', () => {
      const a = peer('a', 2, ['10.8.0.3:443/tcp', '10.8.0.0/24']);
      const b = peer('b', 3, []);
      const map = buildFirewallMap(input([a, b]));
      expect(peerLink(map, a, b)).toMatchObject({ all: true, ports: [] });
    });

    test('IPv6 entries match the IPv6 address of peers', () => {
      const a = peer('a', 2, ['fdcc:ad94:bacf:61a4::cafe:3']);
      const b = peer('b', 3, []);
      const map = buildFirewallMap(input([a, b]));
      expect(peerLink(map, a, b)?.all).toBe(true);
    });

    test('IPv6 entries are ignored when IPv6 is disabled', () => {
      const a = peer('a', 2, ['fdcc:ad94:bacf:61a4::cafe:3']);
      const b = peer('b', 3, []);
      const map = buildFirewallMap(input([a, b], { enableIpv6: false }));
      expect(peerLink(map, a, b)).toBeUndefined();
    });

    test('disabled clients neither send nor receive', () => {
      const a = peer('a', 2, ['10.8.0.0/24']);
      const b = peer('b', 3, ['10.8.0.0/24'], { enabled: false });
      const map = buildFirewallMap(input([a, b]));
      expect(map.links.filter((l) => l.kind === 'peer')).toHaveLength(0);
    });
  });

  describe('replies', () => {
    // Up to v15.5.0 the chain has no ESTABLISHED rule, so a reply from B to A
    // is filtered by B's own rules and needs a port-less entry covering A.
    test('replies pass when the target may reach the sender on any port', () => {
      const a = peer('a', 2, ['10.8.0.3:22/tcp']);
      const b = peer('b', 3, ['10.8.0.2']);
      const map = buildFirewallMap(input([a, b]));
      expect(peerLink(map, a, b)?.replies).toBe(true);
    });

    test('replies are dropped when the target has no rule back', () => {
      const a = peer('a', 2, ['10.8.0.3']);
      const b = peer('b', 3, ['10.8.0.4']);
      const map = buildFirewallMap(input([a, b]));
      expect(peerLink(map, a, b)?.replies).toBe(false);
    });

    test('a port-restricted rule back does not carry replies', () => {
      const a = peer('a', 2, ['10.8.0.3']);
      const b = peer('b', 3, ['10.8.0.2:443/tcp']);
      const map = buildFirewallMap(input([a, b]));
      expect(peerLink(map, a, b)?.replies).toBe(false);
    });
  });

  describe('networks', () => {
    test('/0 entries become a single internet node', () => {
      const a = peer('a', 2, ['0.0.0.0/0', '::/0']);
      const map = buildFirewallMap(input([a]));
      expect(map.networks).toEqual([
        { id: 'internet', internet: true, cidrs: ['0.0.0.0/0', '::/0'] },
      ]);
      expect(map.links).toContainEqual(
        expect.objectContaining({ kind: 'network', from: a.id, to: 'internet' })
      );
    });

    test('subnets outside the VPN become their own nodes', () => {
      const a = peer('a', 2, ['192.168.1.0/24:445/tcp']);
      const b = peer('b', 3, ['192.168.1.0/24']);
      const map = buildFirewallMap(input([a, b]));
      expect(map.networks).toEqual([
        { id: '192.168.1.0/24', internet: false, cidrs: ['192.168.1.0/24'] },
      ]);
      expect(map.links).toContainEqual(
        expect.objectContaining({
          kind: 'network',
          from: a.id,
          to: '192.168.1.0/24',
          all: false,
          ports: [{ port: 445, proto: 'tcp' }],
        })
      );
    });

    test('entries inside the VPN subnet do not create network nodes', () => {
      const a = peer('a', 2, ['10.8.0.0/24', '10.8.0.3']);
      const map = buildFirewallMap(input([a]));
      expect(map.networks).toEqual([]);
    });
  });

  test('passes through interface state', () => {
    const map = buildFirewallMap(input([], { firewallEnabled: false }));
    expect(map).toMatchObject({
      firewallEnabled: false,
      ipv4Cidr: '10.8.0.0/24',
    });
  });
});

test('does not leak extra client fields into peers', () => {
  const a = { ...peer('a', 2, []), privateKey: 'secret' };
  const map = buildFirewallMap(input([a]));
  expect(map.peers[0]).not.toHaveProperty('privateKey');
});
