# Configuration TypeScript

À lire pour créer ou durcir un `tsconfig.json`, configurer des alias d'import, typer des variables d'environnement ou des modules sans types, accélérer une compilation lente.

## Options de rigueur

```jsonc
{
  "compilerOptions": {
    "strict": true,                          // noImplicitAny, strictNullChecks, etc.
    "noUncheckedIndexedAccess": true,        // arr[i] et obj[k] peuvent être undefined
    "noImplicitOverride": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "exactOptionalPropertyTypes": true,      // optionnel : x?: string n'accepte pas undefined explicite (strict, parfois pénible)
    "isolatedModules": true,                 // requis par Vite, esbuild, SWC
    "forceConsistentCasingInFileNames": true,
    "skipLibCheck": true                     // accélère ; ne vérifie pas les .d.ts des dépendances
  }
}
```

Durcir un projet existant : activer une option à la fois, corriger, committer. Ne pas mélanger avec une fonctionnalité.

## Par contexte

**React + Vite**
```jsonc
{ "compilerOptions": {
  "target": "ES2022", "lib": ["ES2022", "DOM", "DOM.Iterable"],
  "module": "ESNext", "moduleResolution": "bundler",
  "jsx": "react-jsx", "noEmit": true, "isolatedModules": true,
  "resolveJsonModule": true, "allowImportingTsExtensions": true, "strict": true
} }
```

**Node.js (ESM)** : `"module": "NodeNext"`, `"moduleResolution": "NodeNext"`, `"outDir": "dist"`, `"rootDir": "src"`, `"sourceMap": true`, et `"type": "module"` dans `package.json`. Imports relatifs avec extension `.js` (même depuis un `.ts`).

**Serveur MCP / CLI Node** : comme Node ESM ; `"declaration": false` suffit.

**Bibliothèque publiée** : `"declaration": true`, `"declarationMap": true`, `"stripInternal": true`, et un champ `exports` dans `package.json` avec `types`.

**Angular / Next.js** : garder la configuration générée par la CLI et n'ajouter que des options de rigueur.

Plusieurs fichiers : `tsconfig.json` (base) étendu par `tsconfig.build.json` (exclut les tests) et `tsconfig.test.json` (ajoute `"types": ["vitest/globals"]`).

## Alias d'import

```jsonc
{ "compilerOptions": { "baseUrl": ".", "paths": { "@/*": ["src/*"] } } }
```

L'alias doit aussi être déclaré dans l'outil d'exécution (Vite `resolve.alias` ou `vite-tsconfig-paths`, Jest `moduleNameMapper`, Node : `imports` du `package.json` avec `#src/*`). Sinon, la compilation passe mais l'exécution échoue.

## Monorepo : project references

```jsonc
// tsconfig.json racine
{ "files": [], "references": [{ "path": "packages/shared" }, { "path": "packages/web" }] }
// packages/shared/tsconfig.json
{ "compilerOptions": { "composite": true, "rootDir": "src", "outDir": "dist", "declaration": true } }
```

Compiler avec `tsc -b`.

## Déclarations globales

```ts
// src/types/env.d.ts (Vite)
interface ImportMetaEnv {
  readonly VITE_API_URL: string;
}
interface ImportMeta { readonly env: ImportMetaEnv }

// src/types/node-env.d.ts (Node)
declare global {
  namespace NodeJS {
    interface ProcessEnv { DATABASE_URL: string; NODE_ENV: 'development' | 'production' | 'test' }
  }
}
export {};

// Module sans types
declare module 'librairie-sans-types' {
  export function doSomething(v: string): number;
}
```

Ces déclarations ne garantissent pas que la variable existe : valider les variables d'environnement au démarrage (zod).

## Compilation lente

```bash
tsc --extendedDiagnostics          # temps par phase, nombre de fichiers
tsc --generateTrace trace && npx @typescript/analyze-trace trace
tsc --explainFiles > files.txt     # pourquoi un fichier est inclus
```

Causes fréquentes : `include` trop large (dossiers `dist`, `node_modules` inclus par erreur), types récursifs complexes, énormes unions, absence de `incremental: true`.
