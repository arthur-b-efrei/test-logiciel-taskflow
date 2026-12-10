# TaskFlow — Gestionnaire de tâches

TaskFlow est une application web full-stack de gestion et de suivi de tâches permettant à chaque utilisateur de créer un compte, de se connecter de manière sécurisée et d'organiser ses tâches dans un tableau Kanban.

- **Dépôt Git** : [https://github.com/arthur-b-efrei/test-logiciel-taskflow](https://github.com/arthur-b-efrei/test-logiciel-taskflow)

---

## 1. Fonctionnalités actuelles

- Création de compte (`POST /api/auth/register`) avec validation des champs et unicité d'e-mail.
- Connexion (`POST /api/auth/login`), maintien de session via cookie JWT `HttpOnly` et déconnexion (`POST /api/auth/logout`).
- Création, consultation, modification (titre, description, statut, date limite) et suppression de tâches.
- Tableau Kanban interactif en 3 colonnes (**À faire**, **En cours**, **Terminée**) avec glisser-déposer et sélecteur de statut.
- Isolation stricte des tâches par propriétaire côté API et base de données.

---

## 2. Stack technique

| Couche | Technologies | Rôle |
| --- | --- | --- |
| Frontend | React 19, TypeScript, Vite 8, CSS | Interface utilisateur responsive et tableau Kanban |
| Backend | Node.js 24, Express 5 | API REST, validation et règles métier |
| Base de données | MongoDB, Mongoose 9 | Stockage des entités `User` et `Task` |
| Authentification & sécurité | `jsonwebtoken`, `bcryptjs`, `cookie-parser`, `cors` | Hachage de mots de passe (12 rounds) et session JWT en cookie `HttpOnly` |
| Tests & CI | `node:test`, `supertest`, `mongodb-memory-server`, GitHub Actions | Tests unitaires, intégration API, couverture de code et intégration continue |

---

## 3. Architecture et organisation du projet

```text
Utilisateur (Navigateur)
        │
        ▼
Frontend React + TypeScript (http://localhost:5173)
        │  Requêtes HTTP JSON + Cookie HttpOnly (credentials: "include")
        ▼
API REST Express (http://localhost:3000)
        │  Middleware requireAuth + Validation + Règles métier
        ▼
MongoDB via Mongoose (collections users & tasks)
```

### Arborescence réelle

```text
test-logiciel-taskflow/
├── .github/
│   └── workflows/
│       └── ci.yml                       # Pipeline CI (tests backend + couverture + lint/build frontend)
├── backend/
│   ├── config/
│   │   └── db.js                        # Connexion MongoDB via MONGO_URI
│   ├── middleware/
│   │   └── requireAuth.js               # Vérification du cookie JWT et chargement utilisateur
│   ├── models/
│   │   ├── Task.js                      # Schéma Mongoose des tâches
│   │   └── User.js                      # Schéma Mongoose des utilisateurs
│   ├── routes/
│   │   ├── authRoutes.js                # Routes /api/auth/*
│   │   └── taskRoutes.js                # Routes /api/tasks/*
│   ├── test/
│   │   ├── fixtures/
│   │   │   └── testData.js              # Jeux de données reproductibles (nominaux, limites, erreurs)
│   │   ├── helpers/
│   │   │   ├── testDb.js                # Base MongoDB de test isolée (mémoire ou MONGO_URI_TEST)
│   │   │   └── seedTestDb.js            # Script d'initialisation de base de test locale
│   │   ├── integration/
│   │   │   ├── auth.integration.test.js # Tests d'intégration /api/auth/* (TI-02 à TI-10)
│   │   │   ├── health.integration.test.js # Test d'intégration /api/health (TI-01)
│   │   │   └── tasks.integration.test.js  # Tests d'intégration /api/tasks/* (TI-11 à TI-22)
│   │   ├── models.test.js               # Tests unitaires des modèles Mongoose (16 cas)
│   │   ├── requireAuth.test.js          # Tests unitaires du middleware requireAuth (9 cas)
│   │   └── README.md                    # Guide détaillé des tests backend
│   ├── .env.example                     # Exemple de configuration locale (sans secret réel)
│   ├── .env.test.example                # Exemple de configuration pour base de test dédiée
│   ├── app.js                           # Configuration Express (CORS, cookies, routes)
│   ├── package.json                     # Dépendances et scripts (start, dev, test, coverage...)
│   └── server.js                        # Point d'entrée serveur HTTP + connexion MongoDB
├── docs/
│   └── tests/
│       ├── fiches-tests-arthur.md       # Fiches de tests détaillées (Unitaires & Intégration)
│       └── rapports/
│           ├── backend-tests-junit.xml  # Rapport JUnit XML généré
│           └── backend-tests-output.txt # Sortie console + rapport de couverture
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── LoginForm.tsx
│   │   │   ├── RegisterForm.tsx
│   │   │   ├── TaskForm.tsx
│   │   │   ├── TaskItem.tsx
│   │   │   └── TaskList.tsx
│   │   ├── services/
│   │   │   └── authService.ts
│   │   ├── types/
│   │   │   ├── Task.ts
│   │   │   └── User.ts
│   │   ├── App.tsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.tsx
│   └── package.json
├── .gitignore
└── README.md
```

---

## 4. Installation et lancement de l'application

### Prérequis

- Node.js 22+ (testé avec Node.js 24) et npm
- MongoDB accessible localement (uniquement pour lancer l'application ; les tests automatisés fonctionnent en mémoire sans MongoDB local)
- Git

### 1. Cloner le dépôt

```bash
git clone https://github.com/arthur-b-efrei/test-logiciel-taskflow.git
cd test-logiciel-taskflow
```

### 2. Configurer et démarrer le backend

```bash
cd backend
npm install
cp .env.example .env
```

Renseigner les variables dans `backend/.env` (ne jamais commiter ce fichier) :

```env
PORT=3000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/taskflow
JWT_SECRET=remplacer_par_un_secret_aleatoire_long_et_unique
```

Lancer le serveur :

```bash
npm start
# ou en mode rechargement automatique :
npm run dev
```

L'API est disponible sur `http://localhost:3000`.

### 3. Installer et démarrer le frontend

Dans un second terminal :

```bash
cd frontend
npm install
npm run dev
```

L'interface React est disponible sur `http://localhost:5173`.

---

## 5. Lancer les tests et la couverture

Depuis la racine du projet :

```bash
# Tous les tests backend (25 unitaires + 22 intégration = 47 tests)
npm --prefix backend test

# Uniquement les tests unitaires
npm --prefix backend run test:unit

# Uniquement les tests d'intégration API
npm --prefix backend run test:integration

# Tous les tests + rapport de couverture de code natif Node.js
npm --prefix backend run test:coverage

# Générer l'export JUnit XML (docs/tests/rapports/backend-tests-junit.xml)
npm --prefix backend run test:junit

# Vérifier le lint et le build frontend
npm --prefix frontend run lint
npm --prefix frontend run build
```

Les tests d'intégration utilisent par défaut `mongodb-memory-server` (base `taskflow_test` entièrement isolée en mémoire). Pour utiliser une instance MongoDB locale dédiée aux tests, copier `backend/.env.test.example` vers `backend/.env.test` et exporter `MONGO_URI_TEST` (un garde-fou impose que le nom de la base contienne `test`).

Pour initialiser une base locale de test avec des données reproductibles (`alice.test@taskflow.local` et `bob.test@taskflow.local`) :

```bash
npm --prefix backend run seed:test
```

---

## 6. Documentation de l'API REST

- **Base URL** : `http://localhost:3000`
- **Format d'échange** : JSON (`Content-Type: application/json`)
- **Authentification** : cookie `taskflow_token` contenant un JWT signé (`HS256`, durée `1d`) avec attributs `HttpOnly`, `SameSite=Lax`, `Path=/` et `Secure` en production (`NODE_ENV=production`). Le navigateur doit envoyer `credentials: "include"`.

### Santé de l'API

#### `GET /api/health`
- **Authentification** : Non
- **Réponse `200 OK`** :
```json
{ "status": "ok" }
```

### Authentification (`/api/auth`)

#### `POST /api/auth/register`
- **Authentification** : Non
- **Corps JSON** :
```json
{
  "name": "Alice Martin",
  "email": "alice@example.com",
  "password": "Password123!"
}
```
- **Règles de validation** : `name` requis (1 à 100 car.), `email` valide et unique (normalisé en minuscules), `password` de 8 caractères minimum et 72 octets UTF-8 maximum.
- **Réponse `201 Created`** + en-tête `Set-Cookie: taskflow_token=...` :
```json
{
  "message": "Compte créé avec succès",
  "user": { "id": "66f...", "name": "Alice Martin", "email": "alice@example.com" }
}
```
- **Codes d'erreur** :
  - `400 Bad Request` : champs manquants ou invalides.
  - `409 Conflict` : `{ "error": "Cet email est déjà utilisé" }`.
  - `500 Internal Server Error` : `{ "error": "Erreur interne du serveur" }`.

#### `POST /api/auth/login`
- **Authentification** : Non
- **Corps JSON** :
```json
{
  "email": "alice@example.com",
  "password": "Password123!"
}
```
- **Réponse `200 OK`** + en-tête `Set-Cookie: taskflow_token=...` :
```json
{
  "message": "Connexion réussie",
  "user": { "id": "66f...", "name": "Alice Martin", "email": "alice@example.com" }
}
```
- **Codes d'erreur** :
  - `400 Bad Request` : `{ "error": "Email et mot de passe requis" }`.
  - `401 Unauthorized` : `{ "error": "Identifiants incorrects" }`.
  - `500 Internal Server Error` : `{ "error": "Erreur interne du serveur" }`.

#### `GET /api/auth/me`
- **Authentification** : Cookie `taskflow_token`
- **Réponse `200 OK`** :
```json
{
  "user": { "id": "66f...", "name": "Alice Martin", "email": "alice@example.com" }
}
```
- **Codes d'erreur** :
  - `401 Unauthorized` : `{ "error": "Non authentifié" }`, `{ "error": "Utilisateur introuvable" }` ou `{ "error": "Session invalide ou expirée" }`.

#### `POST /api/auth/logout`
- **Authentification** : Optionnelle
- **Réponse `200 OK`** (efface le cookie `taskflow_token`) :
```json
{ "message": "Déconnexion réussie" }
```

### Tâches (`/api/tasks`)

Toutes les routes ci-dessous sont protégées par le middleware `requireAuth`. En l'absence de session valide, elles retournent `401 Unauthorized` (`"Authentification requise"`, `"Session invalide"`, `"Utilisateur introuvable"` ou `"Session invalide ou expirée"`).

#### Modèle d'une tâche
```json
{
  "_id": "66f...",
  "title": "Rédiger le cahier de tests",
  "description": "Couvrir les cas nominaux, limites et erreurs",
  "status": "todo",
  "dueDate": "2026-12-20T00:00:00.000Z",
  "user": "66f...",
  "createdAt": "2026-12-10T14:00:00.000Z",
  "updatedAt": "2026-12-10T14:00:00.000Z"
}
```

#### `GET /api/tasks`
- **Description** : Retourne la liste des tâches de l'utilisateur connecté, triées par `createdAt` décroissant.
- **Réponse `200 OK`** : tableau JSON de tâches `Task[]`.
- **Erreurs** : `401`, `500`.

#### `GET /api/tasks/:id`
- **Paramètre URL** : `:id` (ObjectId MongoDB sur 24 caractères hexadécimaux).
- **Réponse `200 OK`** : objet `Task`.
- **Erreurs** :
  - `400 Bad Request` : `{ "error": "Identifiant de tâche invalide" }`.
  - `401 Unauthorized` : non authentifié.
  - `404 Not Found` : `{ "error": "Tâche introuvable" }` (inexistante ou appartenant à un autre utilisateur).
  - `500 Internal Server Error`.

#### `POST /api/tasks`
- **Corps JSON** :
```json
{
  "title": "Nouvelle tâche",
  "description": "Description facultative",
  "status": "todo",
  "dueDate": "2026-12-20"
}
```
  - `title` : obligatoire (chaîne non vide après trim).
  - `description` : facultative (chaîne, défaut `""`).
  - `status` : facultatif (`"todo"` | `"doing"` | `"done"`, défaut `"todo"`).
  - `dueDate` : facultative (chaîne de date ISO valide ou `null`, défaut `null`).
- **Réponse `201 Created`** : objet `Task` créé.
- **Erreurs** : `400` (champ invalide), `401`, `500`.

#### `PATCH /api/tasks/:id`
- **Paramètre URL** : `:id` (ObjectId MongoDB).
- **Corps JSON** : au moins un champ parmi `title`, `description`, `status`, `dueDate`.
- **Réponse `200 OK`** : objet `Task` mis à jour (`updatedAt` actualisé).
- **Erreurs** :
  - `400 Bad Request` : ID invalide, champ invalide ou `{ "error": "Aucune modification valide fournie" }`.
  - `401 Unauthorized`.
  - `404 Not Found` : `{ "error": "Tâche introuvable" }`.
  - `500 Internal Server Error`.

#### `DELETE /api/tasks/:id`
- **Paramètre URL** : `:id` (ObjectId MongoDB).
- **Réponse `200 OK`** :
```json
{ "message": "Tâche supprimée avec succès" }
```
- **Erreurs** : `400` (ID invalide), `401`, `404` (inexistante ou d'un autre utilisateur), `500`.

---

## 7. Choix techniques importants et limites connues

### Choix techniques
- **JWT dans un cookie `HttpOnly`** plutôt que dans `localStorage` afin d'empêcher la lecture directe du jeton par du JavaScript (mitigation XSS).
- **Isolation des ressources par requête composée** (`{ _id, user: req.user.id }`) : une tâche appartenant à un autre utilisateur retourne `404` afin de ne pas divulguer son existence.
- **Runner natif `node:test` + `supertest` + `mongodb-memory-server`** : permet d'exécuter les tests unitaires et d'intégration rapidement, en isolation complète, sans dépendre d'une base de données locale ni polluer les données réelles.
- **Intégration continue (GitHub Actions)** : exécution automatique des tests backend, de la couverture, du lint et du build frontend à chaque push / pull request.

### Limites connues (écarts par rapport au cahier des charges complet)
- **Gestion de profil** : la modification des informations utilisateur n'est pas encore implémentée.
- **Champs et parcours tâches** : la priorité (`basse`/`normale`/`élevée`), la confirmation avant suppression côté frontend et la mise en évidence automatique des tâches en retard ne sont pas encore implémentées.
- **Projets, équipes et rôles** : les entités Projet, Membres et l'affectation de tâches multi-utilisateurs ne sont pas encore réalisées.
- **Recherche et filtres** : pas de filtrage combiné ni de barre de recherche par mot-clé dans l'interface.
- **Sécurité avancée** : pas de rate limiting sur `/api/auth/login` ni de jeton CSRF dédié en complément de `SameSite=Lax`.
- **Maintenance Mongoose 9** : l'option `{ new: true }` dans `taskRoutes.js` émet un avertissement de dépréciation (`returnDocument: 'after'` recommandé).
