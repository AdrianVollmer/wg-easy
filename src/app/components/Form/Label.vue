<template>
  <RLabel :for="props.for" class="text-sm text-muted md:leading-[2.75rem]">
    <slot />
  </RLabel>
</template>

<script lang="ts" setup>
import { Label as RLabel } from 'reka-ui';

const props = defineProps<{ for: string }>();
</script>
