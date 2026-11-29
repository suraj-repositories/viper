# Multi-Theme Engine

Viper includes an SSR-safe Multi-Theme Engine (`app/plugins/theme.ts`, `app/stores/theme.ts`, `app/composables/useThemeEngine.ts`) that prevents FOUC and hydration mismatches.

## Predefined Palettes

9 palettes are defined in `shared/constants/themes.ts`:
`Monochrome`, `Ocean Blue`, `Emerald`, `Orange`, `Violet`, `Rose`, `Slate`, `Indigo`, `Cyan`.

## Adding a Custom Palette

Add an entry to `THEME_PALETTES` in `shared/constants/themes.ts`:

```ts
{ id: 'amber', name: 'Amber', hex: '#D97706', neutral: 'stone' }
```

## Persistence

- **Guests:** Saved in `viper_theme_prefs` cookie (for SSR) and `localStorage`.
- **Authenticated Users:** Synced with PostgreSQL via `GET /api/preferences` and `PATCH /api/preferences`.
