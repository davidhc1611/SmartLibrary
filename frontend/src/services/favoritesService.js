const keyFor = username => `smartlibrary:favorites:${username || "guest"}`;

const favoritesService = {
  get: username => {
    try {
      const value = JSON.parse(localStorage.getItem(keyFor(username)) || "[]");
      return Array.isArray(value) ? value : [];
    } catch {
      return [];
    }
  },
  toggle: (username, bookId) => {
    const ids = favoritesService.get(username);
    const exists = ids.includes(bookId);
    const next = exists ? ids.filter(id => id !== bookId) : [...ids, bookId];
    localStorage.setItem(keyFor(username), JSON.stringify(next));
    window.dispatchEvent(new Event("smartlibrary-favorites-updated"));
    return { ids: next, favorite: !exists };
  },
};

export default favoritesService;
