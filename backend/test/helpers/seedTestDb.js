const path = require("node:path");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");

const User = require("../../models/User");
const Task = require("../../models/Task");
const { TEST_USERS, TEST_TASKS } = require("../fixtures/testData");
const { assertTestDatabaseUri } = require("./testDb");

dotenv.config({ path: path.resolve(__dirname, "../../.env.test") });

async function seed() {
  const uri = process.env.MONGO_URI_TEST || "mongodb://127.0.0.1:27017/taskflow_test";
  assertTestDatabaseUri(uri);

  await mongoose.connect(uri);
  await Promise.all([User.syncIndexes(), Task.syncIndexes()]);
  await Promise.all([Task.deleteMany({}), User.deleteMany({})]);

  const [aliceHash, bobHash] = await Promise.all([
    bcrypt.hash(TEST_USERS.alice.password, 10),
    bcrypt.hash(TEST_USERS.bob.password, 10),
  ]);

  const [alice, bob] = await User.create([
    {
      name: TEST_USERS.alice.name,
      email: TEST_USERS.alice.email,
      password: aliceHash,
    },
    {
      name: TEST_USERS.bob.name,
      email: TEST_USERS.bob.email,
      password: bobHash,
    },
  ]);

  await Task.create([
    { ...TEST_TASKS.aliceFull, user: alice._id },
    { ...TEST_TASKS.aliceMinimal, user: alice._id },
    { ...TEST_TASKS.aliceDone, user: alice._id },
    { ...TEST_TASKS.bobPrivate, user: bob._id },
  ]);

  console.log(
    `Base de test initialisée (${uri}) : 2 utilisateurs et 4 tâches créés.`,
  );
  await mongoose.disconnect();
}

seed().catch((error) => {
  console.error("Erreur lors du seed de test :", error.message);
  process.exit(1);
});
