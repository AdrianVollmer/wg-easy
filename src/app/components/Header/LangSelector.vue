<template>
  <SelectRoot v-model="langProxy" :default-value="locale">
    <SelectTrigger
      class="hud-control group min-w-28 justify-between font-mono"
      aria-label="Select language"
    >
      <IconsLanguage class="size-3" />
      <SelectValue />
      <IconsArrowDown
        class="size-3 transition-transform group-data-[state=open]:rotate-180"
      />
    </SelectTrigger>

    <SelectPortal>
      <SelectContent
        class="hud-menu max-h-80 overflow-y-auto"
        position="popper"
      >
        <SelectViewport class="p-2">
          <SelectItem
            v-for="(option, index) in langs"
            :key="index"
            :value="option.code"
            class="hud-menu-item"
          >
            <SelectItemText>
              {{ option.name }}
            </SelectItemText>
          </SelectItem>
        </SelectViewport>
      </SelectContent>
    </SelectPortal>
  </SelectRoot>
</template>

<script setup lang="ts">
const { locales, locale, setLocale } = useI18n();

const langProxy = ref(locale);

watchEffect(() => {
  setLocale(langProxy.value);
});

const langs = locales.value.sort((a, b) => a.code.localeCompare(b.code));
</script>
