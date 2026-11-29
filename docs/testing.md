# Testing Guide

## Unit & Integration Tests (Vitest)

Configuration: `vitest.config.ts`

```bash
pnpm test
pnpm run test:watch
```

## End-to-End, Responsive & Accessibility Tests (Playwright)

Configuration: `playwright.config.ts`

```bash
# Build production bundle first (used by Playwright webServer)
pnpm run build

# Run Playwright suite
pnpm run test:e2e
```
