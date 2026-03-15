# Code Style Rules

## Tailwind CSS Conventions

- **Dark mode**: Always use `darkMode: "class"` strategy. The `<html>` element has `class="dark"`.
- **Color tokens**: Use the custom `surface-*` scale for backgrounds and `accent-*` for interactive elements. Never use raw Tailwind grays for main surfaces.
  - Backgrounds: `bg-surface-900` (page), `bg-surface-800` (cards), `bg-surface-700` (skeleton/hover)
  - Borders: `border-surface-700`
  - Accent: `text-accent-light`, `bg-accent`, `hover:bg-accent-dark`
- **Card pattern**: `bg-surface-800 border border-surface-700 rounded-xl p-5 hover:border-accent/30 transition-all duration-300`
- **Spacing**: Use Tailwind's default spacing scale. Cards use `p-5` or `p-6`. Gaps between cards: `gap-4` to `gap-6`.
- **Font**: Inter from Google Fonts. Applied globally via CSS `@import`.
- **No arbitrary values**: Prefer Tailwind's scale over `[custom values]` unless absolutely necessary.

## Shadcn-Style Components

- We don't use Shadcn's CLI (it requires Next.js). Instead, we follow Shadcn's design patterns:
  - Subtle borders with `border-surface-700`
  - Rounded corners with `rounded-xl` or `rounded-lg`
  - Hover states that glow: `hover:shadow-lg hover:shadow-accent/5`
  - Muted text with `text-gray-400`, labels with `text-gray-300 uppercase tracking-wider text-xs font-semibold`

## TypeScript Rules

- **Strict mode**: All apps extend `tsconfig.base.json` which has `"strict": true`
- **Component typing**: Use `React.FC` with explicit prop interfaces
- **No `any`**: Use proper types. Remote module types go in `remotes.d.ts`
- **Interfaces over types**: Prefer `interface` for object shapes, `type` for unions/aliases
- **Event handlers**: Always type events (`React.FormEvent`, `React.ChangeEvent<HTMLInputElement>`)

## File Naming

- Components: `PascalCase.tsx` (e.g., `GitHubExplorer.tsx`)
- Styles: `index.css` in each app's `src/`
- Config files: lowercase (e.g., `webpack.config.js`, `tailwind.config.js`)
- Type declarations: `*.d.ts`

## Import Order

1. React and React types
2. Third-party libraries (recharts, framer-motion)
3. Local components
4. CSS imports (last)
