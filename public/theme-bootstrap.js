(() => {
  const storageKey = 'devportfolio.theme.v1';
  const themeIds = ['nightfall', 'quiet-studio'];
  const defaultTheme = 'nightfall';
  const themeColors = {
    nightfall: '#070D20',
    'quiet-studio': '#F5F3EF',
  };

  let selectedTheme = defaultTheme;
  try {
    const storedTheme = window.localStorage.getItem(storageKey);
    if (themeIds.includes(storedTheme)) {
      selectedTheme = storedTheme;
    } else if (storedTheme !== null) {
      window.localStorage.removeItem(storageKey);
    }
  } catch {
    selectedTheme = defaultTheme;
  }

  document.documentElement.dataset.theme = selectedTheme;
  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor) themeColor.content = themeColors[selectedTheme];
})();
