# Défense en profondeur

À appliquer **après** avoir trouvé la cause racine d'un bug dû à une donnée invalide.

## Principe

Une seule validation donne l'impression d'avoir corrigé, mais elle peut être contournée par un autre chemin de code, un refactoring ou un mock. Valider à **chaque couche** que la donnée traverse rend le bug structurellement impossible.

## Les quatre couches

### 1. Point d'entrée (frontière d'API)
Rejeter ce qui est manifestement invalide.

```python
class CandidatCreate(BaseModel):
    email: EmailStr
    folder: str = Field(min_length=1)
```

### 2. Logique métier
Vérifier que la donnée a du sens pour cette opération précise.

```python
def save_cv(folder: str, name: str):
    if not folder:
        raise ValueError("folder requis pour enregistrer un CV")
```

### 3. Garde-fous d'environnement
Empêcher les opérations dangereuses dans un contexte donné.

```python
if settings.ENV == "test" and not Path(target).resolve().is_relative_to(Path(tempfile.gettempdir())):
    raise RuntimeError(f"Écriture hors du dossier temporaire refusée en test : {target}")
```

### 4. Instrumentation
Journaliser le contexte avant l'opération sensible, pour l'enquête suivante.

```python
log.debug("Écriture CV", extra={"folder": folder, "cwd": os.getcwd()})
```

## Appliquer

1. Tracer le flux : d'où vient la valeur, où est-elle utilisée ?
2. Lister chaque point de passage.
3. Ajouter la validation adaptée à chaque couche.
4. Tester chaque couche : contourner la couche 1 et vérifier que la couche 2 attrape le cas.

Ne pas s'arrêter à un seul point de contrôle : chaque couche attrape des cas que les autres laissent passer (autres chemins de code, mocks, plateformes différentes).
