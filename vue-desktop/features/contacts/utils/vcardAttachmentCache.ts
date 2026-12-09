import { ref } from 'vue'

interface VcardCacheEntry {
  uid: string
  exists: boolean
}

const vcardCache = new Map<string, VcardCacheEntry>()
const vcardCacheVersion = ref(0)

function bumpVcardCacheVersion(): void {
  vcardCacheVersion.value += 1
}

export function useVcardCacheVersion() {
  return vcardCacheVersion
}

export function getVcardCacheEntry(file: string): VcardCacheEntry | null {
  if (file === '') {
    return null
  }

  return vcardCache.get(file) ?? null
}

export function setVcardCacheEntry(file: string, entry: VcardCacheEntry): void {
  if (file === '') {
    return
  }

  const current = vcardCache.get(file)

  if (current?.uid === entry.uid && current.exists === entry.exists) {
    return
  }

  vcardCache.set(file, entry)
  bumpVcardCacheVersion()
}

export function markVcardsExistentByFile(file: string): void {
  if (file === '') {
    return
  }

  const entry = vcardCache.get(file)

  if (entry?.exists === true) {
    return
  }

  if (entry) {
    entry.exists = true
  } else {
    vcardCache.set(file, { uid: '', exists: true })
  }

  bumpVcardCacheVersion()
}

export function markVcardsNonexistentByUid(uids: string[]): void {
  if (uids.length === 0) {
    return
  }

  const uidSet = new Set(uids)
  let changed = false

  for (const [file, entry] of vcardCache) {
    if (entry.uid !== '' && uidSet.has(entry.uid)) {
      vcardCache.set(file, { ...entry, exists: false })
      changed = true
    }
  }

  if (changed) {
    bumpVcardCacheVersion()
  }
}

export function updateVcardUid(file: string, uid: string): void {
  if (file === '') {
    return
  }

  const entry = vcardCache.get(file) ?? { uid: '', exists: true }

  vcardCache.set(file, {
    ...entry,
    uid,
    exists: true,
  })
  bumpVcardCacheVersion()
}
