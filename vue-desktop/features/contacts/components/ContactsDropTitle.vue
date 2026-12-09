<script setup lang="ts">
import { computed, useTemplateRef } from 'vue'

import { receivedAnimTargets } from '../composables/contactsReceivedAnim'
import { useContactsDropZone } from '../composables/useContactsDragDrop'
import type { ContactsDropZoneData } from '../types/contactsDragDrop'

const props = defineProps<{
  zoneData: ContactsDropZoneData
  disabled?: boolean
}>()

const titleRef = useTemplateRef<HTMLElement>('titleRef')

const { isDragOver } = useContactsDropZone(titleRef, {
  zoneData: () => props.zoneData,
  disabled: () => props.disabled ?? false,
})

const showReceivedAnim = computed(() => {
  const targetKey = `${props.zoneData.type}:${props.zoneData.targetId}`

  return receivedAnimTargets.value[targetKey] === true
})
</script>

<template>
  <span
    ref="titleRef"
    class="title"
    :class="{
      recivedAnim: showReceivedAnim,
      droppableHover: isDragOver,
    }"
  >
    <slot />
  </span>
</template>
