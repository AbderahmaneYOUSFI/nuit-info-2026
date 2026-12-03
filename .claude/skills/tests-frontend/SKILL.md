---
name: tests-frontend
description: Écrire et lancer des tests frontend : composants et hooks React (Vitest + Testing Library + MSW), composants et services Angular (TestBed, HttpTestingController), tests de bout en bout Playwright (page objects, mocks réseau, authentification, tests instables), et vérification ponctuelle d'une application dans un navigateur headless (captures, erreurs console). Utiliser quand l'utilisateur demande de tester une interface, un composant, un formulaire ou un parcours, ou quand il faut vérifier qu'une modification d'interface fonctionne vraiment.
---

# Tests frontend

## React : Vitest + Testing Library

```bash
npm i -D vitest jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom
```

`vite.config.js` :
```js
test: { environment: "jsdom", globals: true, setupFiles: "./src/test/setup.js" }
```
`src/test/setup.js` : `import "@testing-library/jest-dom/vitest";`

```jsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import api from "../api/client";
import ItemList from "./ItemList";

vi.mock("../api/client");

test("affiche les items puis ouvre le détail", async () => {
  api.get.mockResolvedValue({ data: [{ id: 1, name: "Alpha" }] });
  render(<ItemList />);
  expect(await screen.findByText("Alpha")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: /ouvrir/i }));
});

test("affiche l'erreur du backend", async () => {
  api.get.mockRejectedValue({ response: { data: { detail: "Interdit" } } });
  render(<ItemList />);
  expect(await screen.findByText("Interdit")).toBeInTheDocument();
});
```

Requêtes par priorité : `getByRole` > `getByLabelText` > `getByText` > `getByTestId`. Tester ce que voit l'utilisateur, pas l'état interne. `findBy*` pour attendre un contenu asynchrone, `queryBy*` pour vérifier une absence.

- **Interactions** : `const user = userEvent.setup()` au début du test, puis `await user.type(...)`, `await user.click(...)`.
- **Providers** (routeur, QueryClient, thème, auth) : un `renderWithProviders(ui)` partagé qui passe un `wrapper` à `render` ; un `QueryClient` neuf par test avec `retry: false`.
- **Mocker le réseau plutôt que le client HTTP** quand c'est possible : MSW intercepte les vraies requêtes et teste aussi le code d'appel.

```jsx
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";

const server = setupServer(http.get("/api/users/:id", ({ params }) => HttpResponse.json({ id: params.id, name: "Alice" })));
beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

test("affiche une erreur si l'API échoue", async () => {
  server.use(http.get("/api/users/:id", () => new HttpResponse(null, { status: 500 })));
  render(<UserProfile id="1" />);
  expect(await screen.findByRole("alert")).toHaveTextContent(/impossible de charger/i);
});
```

- **Hooks** : `renderHook(() => useCounter())`, actions dans `act(...)` ; pour un debounce, `vi.useFakeTimers()` puis `vi.advanceTimersByTime(300)` (et `vi.useRealTimers()` à la fin).

## Angular : TestBed

```ts
describe('ItemService', () => {
  let service: ItemService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(ItemService);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('récupère la liste', () => {
    service.list().subscribe((items) => expect(items.length).toBe(1));
    http.expectOne((r) => r.url.endsWith('/items')).flush([{ id: 1, name: 'A' }]);
  });
});

describe('ItemListComponent', () => {
  it('affiche les items', async () => {
    await TestBed.configureTestingModule({
      imports: [ItemListComponent],
      providers: [{ provide: ItemService, useValue: { list: () => of([{ id: 1, name: 'A' }]) } }],
    }).compileComponents();
    const fixture = TestBed.createComponent(ItemListComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('A');
  });
});
```

`ng test --watch=false` (Karma) ou `npx jest` selon la config. Inputs signal : `fixture.componentRef.setInput('items', [...])`. Guards, `MockStore`, tests marbles : voir le skill `angular-composant` (`references/testing.md`).

## E2E : Playwright

```bash
npm init playwright@latest
```

```ts
import { test, expect } from "@playwright/test";

test("un utilisateur crée un item", async ({ page }) => {
  await page.goto("/items");
  await page.getByRole("button", { name: "Nouvel item" }).click();
  await page.getByLabel("Nom").fill("Alpha");
  await page.getByRole("button", { name: "Enregistrer" }).click();
  await expect(page.getByText("Alpha")).toBeVisible();
});
```

- `webServer` dans `playwright.config.ts` pour démarrer l'app automatiquement.
- Authentification : se connecter une fois dans un projet `setup`, sauvegarder `storageState`, le réutiliser. Pour un SSO externe (Microsoft, Google), prévoir un mode de connexion de test côté backend plutôt que d'automatiser la page du fournisseur.
- Sélecteurs par rôle et label ; jamais de classes CSS (cassent au moindre changement de style).
- Page objects pour les écrans utilisés par plusieurs tests (localisateurs + actions, pas d'assertions).
- Mocker les API lentes ou coûteuses (LLM) avec `page.route("**/api/llm/**", ...)` ; tester aussi les états d'erreur et vide en forçant la réponse.
- Tests indépendants : chaque test crée ses propres données, aucun ordre supposé.
- Jamais de `waitForTimeout` : utiliser les assertions `expect(...).toBeVisible()` qui attendent.
- Déboguer : `npx playwright test --ui`, `npx playwright show-trace` ; valider un correctif d'instabilité avec `--repeat-each=10`.

## Pour aller plus loin

| Sujet | Fichier | Quand le lire |
|---|---|---|
| Playwright avancé | `references/playwright-avance.md` | configuration, auth `storageState`, page objects, fixtures, mocks réseau, tests instables, CI |
| Vérification ponctuelle | `references/verification-navigateur.md` | vérifier soi-même une interface (captures, erreurs console) sans écrire de suite E2E |
| Démarrage de serveurs | `scripts/with_server.py` | lancer backend + frontend, attendre les ports, exécuter un script, tout arrêter (`--help` d'abord) |

## Lancer

```bash
npx vitest run
npx vitest run --coverage
npx playwright test
```
Rapporter fidèlement le résultat (passés/échoués, erreurs). Un test instable se corrige (cause), il ne se relance pas jusqu'au vert.

Sources : Jeffallan/claude-skills (MIT) — skills/playwright-expert, skills/react-expert ; anthropics/skills (Apache 2.0) — skills/webapp-testing (script `scripts/with_server.py` copié)
