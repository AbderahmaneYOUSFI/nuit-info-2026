# Playwright avancé

À lire pour : configurer Playwright, organiser une suite E2E (page objects, fixtures), mocker l'API, gérer l'authentification, corriger un test instable, intégrer en CI.

## Configuration type

```ts
// playwright.config.ts
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,                 // un test.only oublié fait échouer la CI
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI ? [['html', { open: 'never' }], ['junit', { outputFile: 'results.xml' }]] : 'list',
  use: {
    baseURL: process.env.BASE_URL ?? 'http://localhost:5173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    { name: 'setup', testMatch: /.*\.setup\.ts/ },
    { name: 'chromium', use: { ...devices['Desktop Chrome'], storageState: 'e2e/.auth/user.json' }, dependencies: ['setup'] },
    { name: 'mobile', use: { ...devices['Pixel 7'], storageState: 'e2e/.auth/user.json' }, dependencies: ['setup'] },
  ],
  webServer: { command: 'npm run dev', url: 'http://localhost:5173', reuseExistingServer: !process.env.CI, timeout: 120_000 },
});
```

Ajouter `e2e/.auth/` au `.gitignore` (contient des jetons).

## Authentification une seule fois

```ts
// e2e/auth.setup.ts
import { test as setup, expect } from '@playwright/test';

setup('connexion', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill(process.env.E2E_USER!);
  await page.getByLabel('Mot de passe').fill(process.env.E2E_PASSWORD!);
  await page.getByRole('button', { name: 'Se connecter' }).click();
  await expect(page).toHaveURL(/tableau-de-bord/);
  await page.context().storageState({ path: 'e2e/.auth/user.json' });
});
```

SSO externe (Microsoft, Google) : ne pas automatiser la page du fournisseur (MFA, captchas, conditions d'utilisation). Prévoir côté backend un mode de connexion de test (désactivé en production) ou injecter un jeton de test dans `storageState`.

## Sélecteurs, du plus robuste au plus fragile

1. `getByRole('button', { name: 'Enregistrer' })`, `getByRole('heading', { level: 1 })`
2. `getByLabel('Email')`, `getByPlaceholder(...)`
3. `getByText('Bienvenue')`
4. `getByTestId('avatar')` (attribut configurable via `testIdAttribute`)
5. CSS / XPath : dernier recours, cassent au premier changement de style

Affiner plutôt qu'indexer : `page.getByRole('row').filter({ hasText: 'Alice' }).getByRole('button', { name: 'Supprimer' })`. Éviter `nth()` / `first()` sans raison.

## Page objects et fixtures

```ts
export class LoginPage {
  constructor(private readonly page: Page) {}
  readonly email = () => this.page.getByLabel('Email');
  readonly password = () => this.page.getByLabel('Mot de passe');
  readonly submit = () => this.page.getByRole('button', { name: 'Se connecter' });
  readonly error = () => this.page.getByRole('alert');
  async goto() { await this.page.goto('/login'); }
  async login(email: string, pwd: string) { await this.email().fill(email); await this.password().fill(pwd); await this.submit().click(); }
}

// fixtures.ts
export const test = base.extend<{ loginPage: LoginPage }>({
  loginPage: async ({ page }, use) => { await use(new LoginPage(page)); },
});
export { expect } from '@playwright/test';
```

Les page objects contiennent des localisateurs et des actions, **pas d'assertions** (elles restent dans les tests). Composants partagés (barre de navigation) : un objet dédié réutilisé par plusieurs pages.

## Mocker le réseau

```ts
await page.route('**/api/users', (route) => route.fulfill({ json: [{ id: 1, name: 'Alice' }] }));
await page.route('**/api/users', (route) => route.fulfill({ status: 500, json: { detail: 'Erreur' } }));   // état d'erreur
await page.route('**/api/**', (route) => route.request().url().includes('/llm/') ? route.fulfill({ json: FAKE }) : route.continue());
await page.route('**/api/products', async (route) => {                                                   // modifier la vraie réponse
  const res = await route.fetch();
  const json = await res.json();
  await route.fulfill({ json: { ...json, items: [] } });                                                   // forcer l'état vide
});
const resp = page.waitForResponse('**/api/users');      // déclarer AVANT l'action
await page.getByRole('button', { name: 'Charger' }).click();
expect((await resp).status()).toBe(200);
```

`page.routeFromHAR('mocks/api.har', { url: '**/api/**', update: false })` rejoue des réponses enregistrées.

## Tests instables

| Cause | Correction |
|---|---|
| Action avant que l'élément soit prêt | localisateurs + assertions web-first (`await expect(loc).toBeVisible()`), jamais `waitForTimeout` |
| Données pas encore chargées | `await expect(...).toHaveText(...)` (réessaie) ou `waitForResponse` déclaré avant l'action |
| Animation en cours | attendre l'état final (`toBeVisible`, `toBeHidden`) ; désactiver les animations en test si possible |
| Tests qui partagent des données | chaque test crée ses données (API ou fixture) ; réinitialisation dans `beforeEach` |
| Ordre des résultats non garanti | trier côté API ou filtrer le localisateur par texte |

Diagnostic : `npx playwright test --ui`, `--headed`, `PWDEBUG=1`, `await page.pause()`, puis `npx playwright show-trace test-results/.../trace.zip`. Vérifier la stabilité d'un correctif : `npx playwright test fichier.spec.ts --repeat-each=10`. Les `retries` en CI aident à collecter une trace, ils ne corrigent rien.

Capturer les erreurs du navigateur dans un test : `page.on('console', m => m.type() === 'error' && errors.push(m.text()))`, `page.on('pageerror', e => errors.push(e.message))`, puis `expect(errors).toEqual([])`.

## CI (exemple GitHub Actions / GitLab équivalent)

```yaml
- run: npm ci
- run: npx playwright install --with-deps chromium
- run: npx playwright test
- uses: actions/upload-artifact@v4
  if: always()
  with: { name: playwright-report, path: playwright-report/ }
```
