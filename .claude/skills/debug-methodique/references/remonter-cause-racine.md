# Remonter à la cause racine

À utiliser quand l'erreur se produit loin dans la pile d'appels (fichier créé au mauvais endroit, requête sur la mauvaise base, valeur vide qui explose trois couches plus bas) et qu'on ne sait pas d'où vient la mauvaise donnée.

## Principe

Le réflexe est de corriger là où l'erreur apparaît. C'est traiter le symptôme. Il faut remonter la chaîne d'appels jusqu'au **déclencheur d'origine**, corriger là, puis ajouter des garde-fous (voir `defense-en-profondeur.md`).

## Méthode

1. **Observer le symptôme** : `FileNotFoundError: /app/uploads//cv.pdf`.
2. **Trouver la cause immédiate** : quelle ligne produit l'erreur ? `open(os.path.join(base_dir, user_dir, name))`.
3. **Qui a appelé, avec quoi ?**
   ```
   save_cv(user_dir="")            <- valeur vide
     appelé par upload_candidate()
       appelé par la route POST /candidats/{id}/cv
         alimentée par candidat.folder, jamais initialisé pour les anciens candidats
   ```
4. **Continuer à remonter** tant que la valeur n'a pas d'origine claire.
5. **Corriger à la source** (initialiser `folder` à la création + migration des anciens), pas en ajoutant `if user_dir:` au fond de la pile.

## Instrumenter quand on ne peut pas tracer à la main

Logger **avant** l'opération dangereuse, avec le contexte et la pile :

```python
import logging, os, traceback
log = logging.getLogger(__name__)

def save_cv(user_dir: str, name: str):
    log.error("DEBUG save_cv user_dir=%r cwd=%s\n%s", user_dir, os.getcwd(), "".join(traceback.format_stack()))
    ...
```

```ts
console.error("DEBUG save", { dir, cwd: process.cwd(), stack: new Error().stack });
```

- Dans les tests, utiliser la sortie d'erreur (`console.error`, `log.error`, `print(..., file=sys.stderr)`) : le logger applicatif peut être muet.
- Filtrer : `pytest -s 2>&1 | grep "DEBUG save_cv"`.
- Dans les piles obtenues, chercher : quel test ou quelle route, quelle ligne, quel paramètre revient à chaque fois.

## Trouver le test qui pollue

Si un fichier ou un état apparaît pendant la suite de tests sans savoir lequel le crée : lancer les fichiers de test un par un (bisection) et vérifier après chacun si la pollution est apparue. S'arrêter au premier coupable.

```bash
for f in tests/test_*.py; do
  pytest -q "$f" >/dev/null 2>&1
  if [ -e "chemin/pollue" ]; then echo "Coupable : $f"; break; fi
done
```

## Règle

Ne jamais corriger seulement là où l'erreur apparaît. Remonter, corriger la source, puis rendre le bug impossible à chaque couche.
