<template>
  <main>
    <UiBanner />
    <HeaderInsecure />
    <div class="hud-panel mx-auto mt-4 flex w-72 flex-col gap-5 p-6">
      <!-- Avatar -->
      <div
        class="relative mx-auto mb-3 mt-2 grid h-20 w-20 place-items-center border border-accent/60 bg-accent/5 shadow-[inset_0_0_24px_rgb(var(--c-accent)/0.15)]"
      >
        <IconsAvatar class="h-10 w-10 text-accent" />
      </div>

      <NuxtPage />
    </div>
  </main>
</template>
