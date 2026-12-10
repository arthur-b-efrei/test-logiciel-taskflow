# Tests backend TaskFlow

Les tests backend couvrent deux catégories :

- **Tests unitaires** (`test/models.test.js`, `test/requireAuth.test.js`) : 25 cas sans base de données ni serveur HTTP.
- **Tests d'intégration API** (`test/integration/*.test.js`) : 22 cas (`TI-01` à `TI-22`) testant les vraies routes Express (`/api/health`, `/api/auth/*`, `/api/tasks/*`) avec `supertest` et une base MongoDB isolée.

## Prérequis

- Node.js 22+ (testé avec Node.js 24)
- Dépendances installées :

```bash
npm --prefix backend ci
```

## Commandes d'exécution (depuis la racine du dépôt)

```bash
# Exécuter tous les tests backend (unitaires + intégration)
npm --prefix backend test

# Exécuter uniquement les tests unitaires
npm --prefix backend run test:unit

# Exécuter uniquement les tests d'intégration API
npm --prefix backend run test:integration

# Exécuter tous les tests avec rapport de couverture de code
npm --prefix backend run test:coverage

# Exporter le rapport JUnit XML dans docs/tests/rapports/backend-tests-junit.xml
npm --prefix backend run test:junit
```

## Isolation des données de test

- Par défaut, `test/helpers/testDb.js` démarre automatiquement une instance **MongoDB en mémoire** (`mongodb-memory-server`) nommée `taskflow_test` et vide les collections avant chaque test. Aucune donnée réelle n'est lue ni modifiée.
- Si vous souhaitez exécuter les tests contre une instance MongoDB locale dédiée, définissez `MONGO_URI_TEST` (voir `backend/.env.test.example`). Un garde-fou refuse toute connexion si le nom de la base ne contient pas `test`.
- Les jeux de données reproductibles sont centralisés dans `test/fixtures/testData.js`.
- Pour pré-remplir une base locale de test (ex. pour les tests E2E ou manuels) :

```bash
npm --prefix backend run seed:test
```
