# Attendre une condition, pas une durée

Pour les tests instables : ils passent sur une machine rapide et échouent en CI ou sous charge parce qu'ils devinent un délai (`sleep`, `setTimeout`).

## Principe

Attendre la condition qui compte réellement, avec un délai maximum et un message clair.

```ts
// Avant : on devine
await new Promise((r) => setTimeout(r, 50));
expect(getResult()).toBeDefined();

// Après : on attend la condition
await waitFor(() => getResult() !== undefined, "résultat disponible");
expect(getResult()).toBeDefined();
```

## Fonction générique

```ts
async function waitFor<T>(cond: () => T | undefined | null | false, description: string, timeoutMs = 5000): Promise<T> {
  const start = Date.now();
  while (true) {
    const result = cond();             // relire l'état à chaque tour
    if (result) return result;
    if (Date.now() - start > timeoutMs) throw new Error(`Délai dépassé en attendant : ${description} (${timeoutMs} ms)`);
    await new Promise((r) => setTimeout(r, 10));
  }
}
```

```python
import time

def wait_for(cond, description, timeout=5.0, interval=0.01):
    start = time.monotonic()
    while True:
        result = cond()
        if result:
            return result
        if time.monotonic() - start > timeout:
            raise TimeoutError(f"Délai dépassé en attendant : {description}")
        time.sleep(interval)
```

Les frameworks fournissent souvent l'équivalent : `findBy*` / `waitFor` de Testing Library, `expect(...).toBeVisible()` de Playwright, `awaitItem()` de Turbine, `pumpAndSettle()` en Flutter.

## Cas d'usage

| Situation | Condition |
|---|---|
| Attendre un événement | `waitFor(() => events.find(e => e.type === "DONE"))` |
| Attendre un état | `waitFor(() => machine.state === "ready")` |
| Attendre un nombre | `waitFor(() => items.length >= 5)` |
| Attendre un fichier | `waitFor(() => fs.existsSync(path))` |

## Erreurs fréquentes

- Interroger trop vite (toutes les 1 ms) : gaspille le CPU. 10 ms suffit.
- Pas de délai maximum : boucle infinie si la condition n'arrive jamais.
- Lire l'état une fois avant la boucle : données périmées.

## Quand un délai fixe est justifié

Seulement pour tester un comportement temporel (debounce, throttle, tick périodique). D'abord attendre la condition de déclenchement, puis un délai calculé sur le timing connu, avec un commentaire qui explique pourquoi.
