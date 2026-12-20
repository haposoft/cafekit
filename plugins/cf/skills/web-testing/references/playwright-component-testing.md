# Playwright component testing

Use the built-in `mount` fixture from `@playwright/test` with an app-owned gallery.
Playwright stopped publishing the experimental CT packages. For existing projects
using them, keep Playwright at 1.62 until migration is complete. See the
[official setup and migration guide](https://playwright.dev/docs/test-components).

## Configure a component project

```bash
node ./scripts/init-playwright.js --ct --dir /path/to/project
```

The initializer adds `playwright-ct.config.ts` without overwriting existing files.
It configures the runner only. In the project, use a version of `@playwright/test`
that provides `mount` and serve a gallery via `npm run dev`. Set `GALLERY_URL`
if the gallery differs from `http://localhost:3000/playwright/gallery/index.html`.

## Connect your gallery

- Build the page with the app's bundler, CSS and providers. Include a `#root` element.
- Expose `window.mount({ story, props })` to render a named story. Reject unknown
  story IDs or render failures. Reuse the root when props change.
- Provide `window.unmount()` for teardown. Keep callbacks and framework objects
  in the browser. Pass serializable props from tests.

For example, register this story under `components/Counter/Default`.

```tsx
// src/components/Counter.story.tsx
import { Counter } from './Counter';

export const Default = () => <Counter initial={0} />;
```

```ts
// tests/components/counter.spec.ts
import { test, expect } from '@playwright/test';

test('increments the counter', async ({ mount }) => {
  const counter = await mount('components/Counter/Default');
  await counter.getByRole('button', { name: 'Increment' }).click();
  await expect(counter.getByTestId('count')).toHaveText('1');
});
```

## When to Use CT vs E2E

| Use CT When | Use E2E When |
|-------------|--------------|
| Testing isolated components | Testing user flows |
| Visual regression on components | Navigation, routing |
| Component interactions | Full page behavior |
| Fast feedback during dev | Integration with backend |

## When to Use CT vs Vitest

| Use CT When | Use Vitest When |
|-------------|-----------------|
| Real browser needed | Speed is priority |
| Cross-browser testing | Unit testing logic |
| CSS/layout verification | Mocking is simpler |
| Complex DOM interactions | jsdom is sufficient |

## Limitations

- Complex object passing requires serialization
- Slower than jsdom-based tests
- Watch mode less efficient than Vitest

## Commands

```bash
npx playwright test -c playwright-ct.config.ts
npx playwright test -c playwright-ct.config.ts --ui
```
