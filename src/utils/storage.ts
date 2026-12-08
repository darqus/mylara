type StorageValue = unknown

/**
 * Minimal JSON-backed wrapper over `window.localStorage`.
 *
 * Replaces Quasar's `LocalStorage` plugin so the admin table settings keep the
 * same synchronous API without depending on Quasar.
 */
export const LocalStorage = {
  getItem<T = StorageValue>(key: string): T | null {
    if (typeof window === 'undefined') {
      return null
    }

    const raw = window.localStorage.getItem(key)

    if (raw === null) {
      return null
    }

    try {
      return JSON.parse(raw) as T
    } catch {
      return raw as T
    }
  },

  set(key: string, value: StorageValue): void {
    if (typeof window === 'undefined') {
      return
    }

    window.localStorage.setItem(key, JSON.stringify(value))
  },

  remove(key: string): void {
    if (typeof window === 'undefined') {
      return
    }

    window.localStorage.removeItem(key)
  },

  has(key: string): boolean {
    return (
      typeof window !== 'undefined' && window.localStorage.getItem(key) !== null
    )
  },

  getAllKeys(): string[] {
    return typeof window === 'undefined' ? [] : Object.keys(window.localStorage)
  },
}
