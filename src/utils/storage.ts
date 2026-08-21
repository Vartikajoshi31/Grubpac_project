export const setItem = <T>(key: string, value: T, ttlMs?: number): void => {
  try {
    const item = {
      value,
      expiry: ttlMs ? Date.now() + ttlMs : null,
    };
    localStorage.setItem(key, JSON.stringify(item));
  } catch (error) {
    console.error(`Error saving key "${key}" to localStorage:`, error);
  }
};

export const getItem = <T>(key: string): T | null => {
  try {
    const itemStr = localStorage.getItem(key);
    if (!itemStr) return null;

    // Handle plain string items stored without wrapper
    try {
      const item = JSON.parse(itemStr);
      if (item && typeof item === 'object' && 'value' in item) {
        if (item.expiry && Date.now() > item.expiry) {
          localStorage.removeItem(key);
          return null;
        }
        return item.value as T;
      }
      return item as T;
    } catch {
      return itemStr as unknown as T;
    }
  } catch (error) {
    console.error(`Error reading key "${key}" from localStorage:`, error);
    return null;
  }
};

export const removeItem = (key: string): void => {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error(`Error removing key "${key}" from localStorage:`, error);
  }
};
