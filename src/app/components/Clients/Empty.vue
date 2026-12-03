<template>
  <p class="m-10 text-center font-mono text-sm text-muted">
    {{ $t('client.empty') }}<br /><br />
    <ClientsCreateDialog>
      <BaseSecondaryButton as="span">
        <IconsPlus class="mr-2 w-4" />
        <span>{{ $t('client.new') }}</span>
      </BaseSecondaryButton>
    </ClientsCreateDialog>
  </p>
</template>
