const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const User = require("../../models/User");
const Task = require("../../models/Task");

const TEST_JWT_SECRET = "taskflow-integration-test-secret-only";

let mongoServer = null;
let originalJwtSecret;
let originalNodeEnv;

function assertTestDatabaseUri(uri) {
  let dbName = "";
  try {
    const parsed = new URL(uri);
    dbName = parsed.pathname.replace(/^\//, "");
  } catch {
    throw new Error(`URI MongoDB de test invalide : ${uri}`);
  }

  if (!dbName || !dbName.toLowerCase().includes("test")) {
    throw new Error(
      `Sécurité : la base MONGO_URI_TEST ("${dbName}") doit contenir "test" dans son nom.`,
    );
  }
}

async function connectTestDb() {
  originalJwtSecret = process.env.JWT_SECRET;
  originalNodeEnv = process.env.NODE_ENV;

  process.env.JWT_SECRET = process.env.JWT_SECRET_TEST || TEST_JWT_SECRET;
  process.env.NODE_ENV = "test";

  let uri = process.env.MONGO_URI_TEST;

  if (uri) {
    assertTestDatabaseUri(uri);
  } else {
    mongoServer = await MongoMemoryServer.create();
    uri = mongoServer.getUri("taskflow_test");
  }

  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }

  await mongoose.connect(uri);
  await Promise.all([User.syncIndexes(), Task.syncIndexes()]);
}

async function clearTestDb() {
  await Promise.all([Task.deleteMany({}), User.deleteMany({})]);
}

async function disconnectTestDb() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }

  if (mongoServer) {
    await mongoServer.stop();
    mongoServer = null;
  }

  if (originalJwtSecret === undefined) delete process.env.JWT_SECRET;
  else process.env.JWT_SECRET = originalJwtSecret;

  if (originalNodeEnv === undefined) delete process.env.NODE_ENV;
  else process.env.NODE_ENV = originalNodeEnv;
}

module.exports = {
  connectTestDb,
  clearTestDb,
  disconnectTestDb,
  assertTestDatabaseUri,
};
