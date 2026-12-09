import { ref } from 'vue'

const RECEIVED_ANIM_DURATION_MS = 500

/**
 * Shared highlight flags for contact drop targets (storages / groups).
 * Kept at module scope so toolbar actions and DnD always drive the same map
 * that ContactsDropTitle reads — independent of provide/inject instance identity.
 */
export const receivedAnimTargets = ref<Record<string, boolean>>({})

export function triggerReceivedAnim(targetId: string): void {
  receivedAnimTargets.value = {
    ...receivedAnimTargets.value,
    [targetId]: true,
  }

  window.setTimeout(() => {
    const next = { ...receivedAnimTargets.value }
    delete next[targetId]
    receivedAnimTargets.value = next
  }, RECEIVED_ANIM_DURATION_MS)
}

export function isReceivedAnim(targetId: string): boolean {
  return receivedAnimTargets.value[targetId] === true
}
