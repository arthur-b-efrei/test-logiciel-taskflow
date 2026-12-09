# TaskFlow — Présentation finale

Support de 8 slides · 10 minutes, dont 4 minutes de démonstration.
Les indications « À dire » sont des notes personnelles : ne pas les afficher sur les slides.

## Slide 1 — TaskFlow : organiser ses tâches

**0:00–1:00 · 1 minute**

- Besoin : suivre ses tâches personnelles et leur avancement.
- Un compte et des tâches propres à chaque utilisateur.
- Créer, consulter, modifier et supprimer une tâche.
- Un tableau Kanban : **À faire → En cours → Terminée**.

*Workshop Full Stack — React, Node.js, Express, MongoDB*

**À dire :** « TaskFlow est un gestionnaire de tâches personnel. Le but est de voir rapidement ce qui reste à faire, ce qui est en cours et ce qui est terminé. Le projet met en relation une interface React, une API Express et une base MongoDB. »

## Slide 2 — Une application en trois parties

**1:00–2:00 · 1 minute**

```text
React + TypeScript  ↔  Node.js + Express  ↔  MongoDB
    Interface           API REST             Données
                 HTTP / JSON       Mongoose
```

- Frontend : composants, services et types.
- Backend : routes, middleware et modèles.
- React réutilise les composants ; TypeScript décrit les données.
- Mongoose définit les modèles et valide les documents.

**À dire :** « Par exemple, quand on crée une tâche, React envoie une requête POST avec du JSON. Express vérifie les informations et Mongoose enregistre la tâche dans MongoDB. L'API renvoie la tâche créée et React actualise le tableau. Le navigateur ne se connecte jamais directement à MongoDB. »

## Slide 3 — Données et authentification

**2:00–3:00 · 1 minute**

| Utilisateur — User | Tâche — Task |
| --- | --- |
| Nom, email, mot de passe haché | Titre, description, statut, date limite |
| Un utilisateur possède plusieurs tâches | `user` référence le propriétaire |

**Connexion → vérification bcrypt → JWT en cookie HttpOnly → contrôle par requireAuth**

- JWT valable un jour.
- Les requêtes sur les tâches sont filtrées par propriétaire.

**À dire :** « Le mot de passe est haché avec bcrypt, pas enregistré en clair. Après la connexion, le serveur place un JWT dans un cookie HttpOnly, inaccessible au JavaScript de la page. Le middleware vérifie ce token et retrouve l'utilisateur. Les routes utilisent ensuite son identifiant pour limiter l'accès à ses propres tâches. »

## Slide 4 — Démonstration en direct

**3:00–7:00 · 4 minutes — passer sur l'application**

1. S'inscrire, se déconnecter puis se connecter.
2. Créer **Préparer l'oral**, avec description et date limite.
3. Retrouver la tâche et modifier son titre.
4. Passer de **À faire** à **En cours**, puis **Terminée**.
5. Recharger la page, puis supprimer la tâche.

**Bonus implémenté : glisser-déposer entre les colonnes.**

**Notes de démonstration :**

- 3:00–4:00 : inscription, déconnexion, connexion.
- 4:00–5:00 : création et lecture de la tâche.
- 5:00–6:00 : modification du titre et du statut ; glisser-déposer si vérifié avant l'oral.
- 6:00–7:00 : rechargement, suppression et retour aux slides.
- Pendant la création, rappeler simplement : « React envoie la tâche à Express, qui l'enregistre dans MongoDB. »
- Ne pas démontrer l'édition de la description/date comme terminée : le frontend n'envoie actuellement que le titre lors de l'enregistrement.

## Slide 5 — Organisation du travail

**7:00–7:30 · 30 secondes**

| Partie | Membre et contribution réelle à compléter |
| --- | --- |
| Frontend | [Prénom — contribution] |
| API et données | [Prénom — contribution] |
| Tests et intégration | [Prénom — contribution] |

- Git conserve les évolutions du projet.
- L'historique montre notamment l'authentification, les tâches personnelles et les améliorations de l'interface.

**À personnaliser avant l'oral :** donner la vraie répartition, sans inventer un planning des quatre jours. Si le projet a été réalisé seul, remplacer le tableau par les étapes effectivement suivies. Dans un groupe, répartir aussi les slides et la démonstration pour que chacun parle.

## Slide 6 — Un défi technique : isoler les tâches

**7:30–8:15 · 45 secondes**

- Enjeu : empêcher l'accès à la tâche d'un autre utilisateur.
- Solution : vérifier le JWT et retrouver l'utilisateur connecté.
- Filtrer par l'identifiant de la tâche **et** par son propriétaire.

```js
Task.findOne({
  _id: req.params.id,
  user: req.user.id,
});
```

**À dire :** « Connaître l'identifiant d'une tâche ne doit pas suffire pour y accéder. Le serveur recherche donc une tâche qui correspond à la fois à cet identifiant et à l'utilisateur connecté. »

**À personnaliser :** cet enjeu et sa solution sont visibles dans le code. Ce n'est pas la preuve d'une difficulté personnellement rencontrée. Ajouter ou remplacer par un problème réellement vécu et sa résolution pour répondre exactement à la consigne du professeur.

## Slide 7 — Validation et tests

**8:15–9:00 · 45 secondes**

### 25 tests unitaires réussis

- Modèles : champs requis, statuts, dates et valeurs par défaut.
- Authentification : tokens valides, absents, invalides ou expirés.
- Erreurs : utilisateur introuvable et erreur de base simulée.

**Outils : node:test + node:assert/strict. Aucun accès à MongoDB.**

À compléter : tests des routes HTTP et des interactions React.

**À dire :** « Les tests vérifient des comportements précis. Les modèles sont validés en mémoire et les recherches utilisateur sont simulées. Ils ne modifient aucune donnée. Les 25 tests passent, mais cela ne remplace pas une vérification complète de l'application dans le navigateur. »

## Slide 8 — Bilan et prochaines étapes

**9:00–10:00 · 1 minute**

- **Implémenté :** comptes, CRUD des tâches, Kanban et tâches par utilisateur.
- **À terminer :** l'édition de la description et de la date dans l'interface.
- **À améliorer :** tests API/interface et retours d'erreur lors des modifications.
- **Compétences mobilisées :** relier React à une API, gérer MongoDB et protéger les accès.

**À dire :** « Le prototype couvre le parcours principal d'un gestionnaire de tâches. La description et la date fonctionnent à la création, mais leur modification n'est pas encore reliée à l'API depuis l'interface. Avec davantage de temps, la priorité serait de terminer ce parcours et d'ajouter des tests sur les routes et l'interface. » Adapter les apprentissages à votre expérience réelle.

---

## Préparation avant le passage — hors slides

- Vérifier que MongoDB est disponible et que le fichier backend/.env est configuré, sans jamais afficher ses secrets.
- Dans un terminal : `cd backend`, puis `node server.js`.
- Dans un autre terminal : `cd frontend`, puis `npm run dev`.
- Ouvrir `http://localhost:5173` et répéter le parcours complet.
- Préparer un compte de secours, un email non utilisé pour l'inscription et quelques tâches.
- Vérifier le glisser-déposer ; le sélecteur de statut permet aussi de changer de colonne.
- Préparer quelques captures personnelles en secours ; la démonstration en direct reste requise.
- Pour montrer les tests : `npm --prefix backend test` depuis la racine, idéalement déjà exécuté avant le passage.
- Chronométrer une répétition et viser 9 min 30 pour garder une petite marge.
- Compléter les contributions et la difficulté réellement rencontrée avant de présenter.

**Vérifications effectuées pour ce support :** lecture du code et exécution réussie des 25 tests unitaires. Les parcours navigateur et la connexion à une base réelle n'ont pas été testés pendant la préparation des slides.
