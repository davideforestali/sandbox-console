const memoryStorage: Storage = {
  getItem: () => null,
  setItem: () => undefined,
  removeItem: () => undefined,
  clear: () => undefined,
  key: () => null,
  length: 0,
}

export const getBrowserStorage = (): Storage =>
  typeof window === 'undefined' ? memoryStorage : window.localStorage

// Minimal wrappers around localStorage so we can stub easily in tests.
export const loadFromStorage = <T>(key: string): T | null => {
  try {
    const raw = getBrowserStorage().getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch (error) {
    console.warn(`Failed to read from localStorage for key "${key}"`, error)
    return null
  }
}

export const saveToStorage = <T>(key: string, value: T): void => {
  try {
    getBrowserStorage().setItem(key, JSON.stringify(value))
  } catch (error) {
    console.warn(`Failed to write to localStorage for key "${key}"`, error)
  }
}

export const removeFromStorage = (key: string): void => {
  try {
    getBrowserStorage().removeItem(key)
  } catch (error) {
    console.warn(`Failed to remove localStorage key "${key}"`, error)
  }
}
