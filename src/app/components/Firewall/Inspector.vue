<template>
  <div class="flex min-h-0 flex-col gap-3 overflow-y-auto p-3.5">
    <template v-if="network">
      <div class="flex items-center gap-3">
        <FirewallGlyph network :size="40" />
        <div class="min-w-0">
          <div class="hud-title truncate text-base">{{ network.label }}</div>
          <div class="font-mono text-[11px] text-muted">
            {{ network.network.cidrs.join(' ') }}
          </div>
        </div>
      </div>
      <h3
        class="hud-label flex items-center gap-2 after:h-px after:flex-1 after:bg-line"
      >
        ← {{ $t('firewall.inspector.ingress') }}
      </h3>
      <FirewallLinkRow
        v-for="link in ingress"
        :key="`in-${link.from}`"
        :node="fw.nodeByKey.value.get(peerKey(link.from))!"
        :link="link"
      />
    </template>
    <p v-else-if="!peer" class="font-mono text-xs text-dim">
      {{ $t('firewall.inspector.empty') }}
    </p>
    <template v-else>
      <div class="flex items-center gap-3">
        <FirewallGlyph :seed="peer.publicKey" :size="40" />
        <div class="min-w-0">
          <div class="hud-title truncate text-base">{{ peer.name }}</div>
          <div class="font-mono text-[11px] text-muted">
            {{ peer.ipv4Address }}
            <template v-if="handshake"> · hs {{ handshake }}</template>
          </div>
        </div>
      </div>

      <div
        class="border border-line px-2.5 py-2 font-mono text-[11px] leading-relaxed text-muted"
      >
        <div>
          pubkey <span class="text-fg">{{ shortKey }}</span>
        </div>
        <div v-if="fw.data.value?.enableIpv6">
          ipv6 <span class="text-fg">{{ peer.ipv6Address }}</span>
        </div>
        <div>{{ $t(`firewall.inspector.source.${peer.source}`) }}</div>
      </div>

      <p
        v-if="!peer.enabled"
        class="border border-warn/40 px-2.5 py-2 text-xs text-warn"
      >
        {{ $t('firewall.inspector.disabledPeer') }}
      </p>

      <template v-else>
        <h3
          class="hud-label flex items-center gap-2 after:h-px after:flex-1 after:bg-line"
        >
          {{ $t('firewall.inspector.egress') }} →
        </h3>
        <FirewallLinkRow
          v-for="link in egress"
          :key="`out-${linkTargetKey(link)}`"
          :node="fw.nodeByKey.value.get(linkTargetKey(link))!"
          :link="link"
        />
        <p v-if="egress.length === 0" class="font-mono text-[11.5px] text-dim">
          {{ $t('firewall.inspector.noEgress') }}
        </p>

        <h3
          class="hud-label flex items-center gap-2 after:h-px after:flex-1 after:bg-line"
        >
          ← {{ $t('firewall.inspector.ingress') }}
        </h3>
        <FirewallLinkRow
          v-for="link in ingress"
          :key="`in-${link.from}`"
          :node="fw.nodeByKey.value.get(peerKey(link.from))!"
          :link="link"
        />
        <p v-if="ingress.length === 0" class="font-mono text-[11.5px] text-dim">
          {{ $t('firewall.inspector.noIngress') }}
        </p>
      </template>

      <h3
        class="hud-label flex items-center gap-2 after:h-px after:flex-1 after:bg-line"
      >
        {{ $t('firewall.inspector.rules') }}
      </h3>
      <pre
        class="overflow-x-auto border border-line bg-black/60 px-2.5 py-2 font-mono text-[11px] leading-[1.8] text-muted"
      ><template v-for="entry in peer.entries" :key="entry"><span :class="peer.invalid.includes(entry) ? 'text-danger line-through' : 'text-accent'">ACCEPT</span> {{ peer.ipv4Address }} → {{ entry }}
</template><span class="text-danger">DROP</span>   * → *</pre>
      <p v-if="peer.invalid.length" class="text-xs text-danger">
        {{
          $t('firewall.inspector.invalid', { entries: peer.invalid.join(', ') })
        }}
      </p>

      <NuxtLink
        :to="`/clients/${peer.id}`"
        class="hud-label mt-1 inline-flex items-center justify-center gap-2 border border-accent/50 px-3 py-2 !text-accent transition hover:bg-accent hover:!text-on-accent"
      >
        {{ $t('firewall.inspector.edit') }} →
      </NuxtLink>
    </template>
  </div>
</template>

<script setup lang="ts">
const fw = useFirewall();
const { localeProperties } = useI18n();

const node = computed(() =>
  fw.selected.value ? fw.nodeByKey.value.get(fw.selected.value) : undefined
);
const peer = computed(() =>
  node.value?.kind === 'peer' ? node.value.peer : undefined
);
const network = computed(() =>
  node.value?.kind === 'network' ? node.value : undefined
);

const key = computed(() => node.value?.key ?? '');
const egress = computed(() => fw.outgoing(key.value));
const ingress = computed(() => fw.incoming(key.value));

const shortKey = computed(() => {
  const k = peer.value?.publicKey ?? '';
  return k.length > 12 ? `${k.slice(0, 4)}…${k.slice(-4)}` : k;
});

const handshake = computed(() =>
  peer.value?.latestHandshakeAt
    ? formatTimeAgoIntl(new Date(peer.value.latestHandshakeAt), {
        locale: localeProperties.value.language,
      })
    : null
);
</script>
