<template>
  <SwitchRoot
    :id="id"
    v-model="data"
    :name="id"
    class="relative flex h-6 w-10 shrink-0 cursor-pointer border border-line-hi bg-bg/60 transition focus-within:outline focus-within:outline-1 focus-within:outline-accent data-[state=checked]:border-accent data-[state=checked]:bg-accent/15"
  >
    <SwitchThumb
      class="my-auto block h-3.5 w-3.5 translate-x-[3px] bg-muted transition-transform duration-100 will-change-transform data-[state=checked]:translate-x-[20px] data-[state=checked]:bg-accent data-[state=checked]:shadow-glow"
    />
  </SwitchRoot>
</template>

<script lang="ts" setup>
defineProps<{ id?: string }>();
const data = defineModel<boolean>();
</script>
