try {
  if (localStorage.getItem('qualifinance-theme') === 'light') {
    document.documentElement.dataset.theme = 'light';
    document.querySelector('meta[name="theme-color"]').content = '#f5f7fa';
  }
} catch {
  // O tema escuro é usado se a preferência estiver indisponível.
}
