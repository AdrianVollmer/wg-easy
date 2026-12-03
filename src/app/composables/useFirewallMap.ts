import type { TypedInternalResponse } from 'nitropack/types';
import type { InjectionKey } from 'vue';

export type FirewallMapData = TypedInternalResponse<
  '/api/admin/firewall',
  unknown,
  'get'
>;
export type FwPeer = FirewallMapData['peers'][number];
export type FwNetwork = FirewallMapData['networks'][number];
export type FwLink = FirewallMapData['links'][number];
export type FwPeerLink = Extract<FwLink, { kind: 'peer' }>;

/** A peer or network as drawn on screen */
export type FwNode =
  | { key: string; kind: 'peer'; peer: FwPeer; label: string; sub: string }
  | {
      key: string;
      kind: 'network';
      network: FwNetwork;
      label: string;
      sub: string;
    };

/** Visual class of a link, shared by every view */
export type FwLinkStyle = 'all' | 'ports' | 'network' | 'broken';

export const peerKey = (id: number) => `p:${id}`;
export const networkKey = (id: string) => `n:${id}`;
export const linkTargetKey = (link: FwLink) =>
  link.kind === 'peer' ? peerKey(link.to) : networkKey(link.to);

export function linkStyle(link: FwLink): FwLinkStyle {
  if (link.kind === 'network') return 'network';
  if (!link.replies) return 'broken';
  return link.all ? 'all' : 'ports';
}

const ONLINE_MS = 3 * 60 * 1000;

function ipSortKey(ip: string) {
  return ip
    .split('.')
    .map((part) => part.padStart(3, '0'))
    .join('.');
}

/**
 * Fetches the firewall map and derives the lookups all views need.
 * Selection is shared through `useState` so views stay in sync.
 */
export function useFirewallMap() {
  const { t } = useI18n();
  const { data, refresh, status } = useFetch('/api/admin/firewall', {
    method: 'get',
  });
  const selected = useState<string | null>('firewall-selected', () => null);

  const peers = computed(() =>
    [...(data.value?.peers ?? [])].sort((a, b) =>
      ipSortKey(a.ipv4Address).localeCompare(ipSortKey(b.ipv4Address))
    )
  );

  const nodes = computed<FwNode[]>(() => [
    ...peers.value.map((peer) => ({
      key: peerKey(peer.id),
      kind: 'peer' as const,
      peer,
      label: peer.name,
      sub: peer.ipv4Address,
    })),
    ...(data.value?.networks ?? []).map((network) => ({
      key: networkKey(network.id),
      kind: 'network' as const,
      network,
      label: network.internet ? t('firewall.internet') : network.id,
      // A plain subnet is already its own label
      sub: network.internet ? network.cidrs.join(' ') : '',
    })),
  ]);

  const nodeByKey = computed(
    () => new Map(nodes.value.map((node) => [node.key, node]))
  );

  const links = computed(() => data.value?.links ?? []);

  function outgoing(key: string) {
    return links.value.filter((link) => peerKey(link.from) === key);
  }

  function incoming(key: string) {
    return links.value.filter((link) => linkTargetKey(link) === key);
  }

  function linkBetween(fromKey: string, toKey: string) {
    return links.value.find(
      (link) => peerKey(link.from) === fromKey && linkTargetKey(link) === toKey
    );
  }

  const stats = computed(() => {
    const active = peers.value.filter((peer) => peer.enabled);
    const peerLinks = links.value.filter(
      (link): link is FwPeerLink => link.kind === 'peer'
    );
    const now = Date.now();
    return {
      peers: peers.value.length,
      online: peers.value.filter(
        (peer) =>
          peer.latestHandshakeAt &&
          now - new Date(peer.latestHandshakeAt).getTime() < ONLINE_MS
      ).length,
      paths: peerLinks.length,
      possiblePaths: active.length * Math.max(active.length - 1, 0),
      portScoped: peerLinks.filter((link) => !link.all).length,
      broken: peerLinks.filter((link) => !link.replies).length,
      networkEgress: new Set(
        links.value
          .filter((link) => link.kind === 'network')
          .map((link) => link.from)
      ).size,
    };
  });

  function select(key: string | null) {
    selected.value = key;
  }

  return {
    data,
    status,
    refresh,
    peers,
    nodes,
    nodeByKey,
    links,
    stats,
    selected,
    select,
    outgoing,
    incoming,
    linkBetween,
  };
}

export type FirewallMapState = ReturnType<typeof useFirewallMap>;

const FIREWALL_MAP: InjectionKey<FirewallMapState> = Symbol('firewall-map');

/** Called once by the page; child views use {@link useFirewall} */
export function provideFirewallMap() {
  const state = useFirewallMap();
  provide(FIREWALL_MAP, state);
  return state;
}

export function useFirewall() {
  const state = inject(FIREWALL_MAP);
  if (!state) {
    throw new Error('useFirewall() needs provideFirewallMap() in a parent');
  }
  return state;
}
