# Vérifier une application web avec un script Playwright Python

À lire quand Claude doit **vérifier lui-même** qu'une interface fonctionne (après une modification, pour reproduire un bug, prendre des captures, lire les erreurs de la console), sans écrire une suite E2E permanente. Prérequis : `pip install playwright` puis `playwright install chromium` (demander avant d'installer).

## Choisir l'approche

```
Fichier HTML statique ?
  oui -> lire le HTML pour trouver les sélecteurs, puis script avec file:///chemin/absolu.html
  non -> le serveur tourne déjà ?
           non -> scripts/with_server.py démarre le(s) serveur(s), lance le script, puis les arrête
           oui -> reconnaissance puis action (ci-dessous)
```

## Démarrer les serveurs avec `scripts/with_server.py`

Lancer d'abord `python scripts/with_server.py --help`. Le script attend que chaque port réponde, exécute la commande, puis arrête les serveurs.

```bash
# un serveur
python scripts/with_server.py --server "npm run dev" --port 5173 -- python verif.py

# backend + frontend
python scripts/with_server.py \
  --server "cd backend && python run.py" --port 8001 \
  --server "cd frontend && npm run dev" --port 5173 \
  --timeout 60 -- python verif.py
```

Limite sous Windows : le serveur est lancé via un shell ; à l'arrêt, le processus enfant (Node, Uvicorn) peut survivre. Vérifier le port ensuite (`netstat -ano | findstr :5173`) et arrêter le processus restant si besoin. Si le serveur tourne déjà, ne pas utiliser ce script.

## Reconnaissance puis action

```python
from playwright.sync_api import sync_playwright

errors = []
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.on("console", lambda m: errors.append(f"[{m.type}] {m.text}") if m.type in ("error", "warning") else None)
    page.on("pageerror", lambda e: errors.append(f"[pageerror] {e}"))

    page.goto("http://localhost:5173")
    page.wait_for_load_state("networkidle")       # application dynamique : attendre l'exécution du JS AVANT d'inspecter

    # 1. Reconnaissance : ce qui est réellement rendu
    page.screenshot(path="etat-initial.png", full_page=True)
    for b in page.get_by_role("button").all():
        print("bouton:", b.inner_text() if b.is_visible() else "[caché]")
    for i in page.locator("input, textarea, select").all():
        print("champ:", i.get_attribute("name") or i.get_attribute("id"), i.get_attribute("type"))

    # 2. Action avec les sélecteurs découverts
    page.get_by_label("Email").fill("test@example.com")
    page.get_by_role("button", name="Enregistrer").click()
    page.get_by_role("status").wait_for()          # attendre un état, pas une durée

    page.screenshot(path="apres-action.png", full_page=True)
    browser.close()

print("\n".join(errors) or "Aucune erreur console")
```

Écrire les captures dans le dossier temporaire de la session (scratchpad), pas dans le projet. Regarder les captures (outil de lecture d'image) avant de conclure.

## Règles

- Toujours `headless=True` et fermer le navigateur.
- Ne jamais inspecter le DOM d'une application dynamique avant `networkidle` (ou l'apparition d'un élément attendu).
- Préférer `get_by_role` / `get_by_label` aux sélecteurs CSS.
- Préférer `wait_for` / `expect` à `wait_for_timeout`.
- Rapporter ce qui a été vu (captures, erreurs console, statut des requêtes), pas ce qui était supposé.
