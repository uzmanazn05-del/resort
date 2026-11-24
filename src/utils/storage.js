const STORAGE_PREFIX = "mango_resort_";

export const storage = {
  get(key, defaultValue = []) {
    try {
      const data = localStorage.getItem(STORAGE_PREFIX + key);
      return data !== null ? JSON.parse(data) : defaultValue;
    } catch (error) {
      console.error("Storage read error:", error);
      return defaultValue;
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error("Storage save error:", error);
      return false;
    }
  },

  remove(key) {
    localStorage.removeItem(STORAGE_PREFIX + key);
  },

  clearAll() {
    Object.keys(localStorage)
      .filter(key => key.startsWith(STORAGE_PREFIX))
      .forEach(key => localStorage.removeItem(key));
  }
};