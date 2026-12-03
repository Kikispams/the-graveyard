import '@testing-library/jest-dom'

// ── localStorage mock ──────────────────────────────────────
// jsdom provides a real localStorage implementation, but we
// want to be able to clear it between tests cleanly.
beforeEach(() => {
  localStorage.clear()
})
