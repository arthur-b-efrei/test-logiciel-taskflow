const mongoose = require("mongoose");

const TEST_USERS = {
  alice: {
    name: "Alice Martin",
    email: "alice.test@taskflow.local",
    password: "Password123!",
  },
  bob: {
    name: "Bob Dupont",
    email: "bob.test@taskflow.local",
    password: "BobPassword456!",
  },
  unnormalized: {
    name: "  Claire Moreau  ",
    email: "  CLAIRE.TEST@TaskFlow.LOCAL  ",
    password: "ClairePassword789!",
  },
};

const BOUNDARY_USERS = {
  minPassword8Chars: {
    name: "Borne Min",
    email: "min8@taskflow.local",
    password: "a".repeat(8),
  },
  maxPassword72Bytes: {
    name: "Borne Max",
    email: "max72@taskflow.local",
    password: "p".repeat(72),
  },
  tooShortPassword7Chars: {
    name: "Trop Court",
    email: "short7@taskflow.local",
    password: "a".repeat(7),
  },
  tooLongPassword73Bytes: {
    name: "Trop Long",
    email: "long73@taskflow.local",
    password: "p".repeat(73),
  },
  tooLongName101Chars: {
    name: "n".repeat(101),
    email: "longname@taskflow.local",
    password: "Password123!",
  },
  invalidEmail: {
    name: "Email Invalide",
    email: "pas-un-email",
    password: "Password123!",
  },
};

const TEST_TASKS = {
  aliceFull: {
    title: "Rédiger le cahier de tests",
    description: "Couvrir les cas nominaux, limites et erreurs de l'API",
    status: "doing",
    dueDate: "2026-12-20",
  },
  aliceMinimal: {
    title: "Vérifier la CI GitHub Actions",
  },
  aliceDone: {
    title: "Nettoyer cookies.txt du dépôt",
    description: "Retirer le jeton JWT du suivi Git",
    status: "done",
    dueDate: "2026-12-10",
  },
  bobPrivate: {
    title: "Tâche privée de Bob",
    description: "Ne doit jamais être visible ni modifiable par Alice",
    status: "todo",
    dueDate: "2026-12-25",
  },
};

const INVALID_OBJECT_ID = "id-non-valide-123";
const NONEXISTENT_OBJECT_ID = new mongoose.Types.ObjectId().toString();

module.exports = {
  TEST_USERS,
  BOUNDARY_USERS,
  TEST_TASKS,
  INVALID_OBJECT_ID,
  NONEXISTENT_OBJECT_ID,
};
