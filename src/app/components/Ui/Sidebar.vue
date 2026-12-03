<template>
  <aside
    class="z-30 border-line bg-bg/80 backdrop-blur max-lg:sticky max-lg:top-0 max-lg:border-b lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:border-r"
  >
    <div class="flex items-center justify-between px-4 py-4 lg:px-5 lg:pb-6">
      <HeaderLogo />
      <button
        class="p-2 text-muted hover:text-accent lg:hidden"
        :aria-expanded="open"
        :aria-label="$t('layout.menu')"
        @click="open = !open"
      >
        <Bars3Icon v-if="!open" class="size-5" />
        <XMarkIcon v-else class="size-5" />
      </button>
    </div>

    <div
      class="flex-1 flex-col gap-4 px-3 pb-4 lg:flex lg:overflow-y-auto"
      :class="open ? 'flex' : 'hidden'"
    >
      <nav class="flex flex-col gap-0.5">
        <template v-for="(item, index) in items" :key="item.to">
          <NuxtLink
            :to="item.to"
            class="flex items-center gap-3 border-l-2 px-3 py-2 font-display text-[12.5px] font-medium uppercase tracking-[0.1em] transition"
            :class="
              isActive(item)
                ? 'border-accent bg-gradient-to-r from-accent/10 to-transparent text-fg'
                : 'border-transparent text-muted hover:text-fg'
            "
            @click="open = false"
          >
            <span
              class="w-5 font-mono text-[11px]"
              :class="isActive(item) ? 'text-accent' : 'text-dim'"
            >
              {{ String(index + 1).padStart(2, '0') }}
            </span>
            {{ item.name }}
          </NuxtLink>
          <div
            v-if="item.children && isActive(item)"
            class="mb-1 ml-[42px] flex flex-col border-l border-line"
          >
            <NuxtLink
              v-for="child in item.children"
              :key="child.to"
              :to="child.to"
              class="px-3 py-1.5 text-[13px] transition"
              :class="
                route.path === child.to
                  ? 'text-accent'
                  : 'text-muted hover:text-fg'
              "
              @click="open = false"
            >
              {{ child.name }}
            </NuxtLink>
          </div>
        </template>
      </nav>

      <div class="mt-auto flex flex-col gap-3">
        <div
          v-if="iface"
          class="border border-line p-2.5 font-mono text-[11px] leading-relaxed text-muted"
        >
          <div class="flex items-center gap-2 text-accent">
            <span class="size-1.5 animate-pulse bg-accent shadow-glow" />
            {{ iface.name }}
          </div>
          <div><span class="text-dim">net </span>{{ iface.ipv4Cidr }}</div>
          <div><span class="text-dim">port </span>{{ iface.port }}/udp</div>
          <div>
            <span class="text-dim">fw </span>
            <span :class="iface.firewallEnabled ? 'text-accent' : 'text-warn'">
              {{ iface.firewallEnabled ? 'filtering' : 'open' }}
            </span>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <HeaderLangSelector />
          <HeaderChartToggle />
        </div>
        <UiUserMenu />
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { Bars3Icon, XMarkIcon } from '@heroicons/vue/24/outline';

type NavItem = {
  to: string;
  name: string;
  children?: { to: string; name: string }[];
};

const { t } = useI18n();
const route = useRoute();
const authStore = useAuthStore();
const open = ref(false);

const isAdmin = computed(
  () =>
    !!authStore.userData && hasPermissions(authStore.userData, 'admin', 'any')
);

const items = computed<NavItem[]>(() => [
  { to: '/', name: t('pages.clients') },
  ...(isAdmin.value
    ? [
        { to: '/firewall', name: t('pages.firewall') },
        {
          to: '/admin',
          name: t('pages.admin.panel'),
          children: ['general', 'config', 'interface', 'hooks'].map((id) => ({
            to: `/admin/${id}`,
            name: t(`pages.admin.${id}`),
          })),
        },
      ]
    : []),
  { to: '/me', name: t('pages.me') },
]);

function isActive(item: NavItem) {
  if (item.to === '/') {
    return route.path === '/' || route.path.startsWith('/clients');
  }
  return route.path.startsWith(item.to);
}

const { data: iface } = useFetch('/api/admin/interface', {
  method: 'get',
  immediate: isAdmin.value,
  watch: [isAdmin],
});
</script>
