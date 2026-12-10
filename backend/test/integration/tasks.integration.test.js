const { describe, it, before, after, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");

const app = require("../../app");
const Task = require("../../models/Task");
const {
  TEST_USERS,
  TEST_TASKS,
  INVALID_OBJECT_ID,
  NONEXISTENT_OBJECT_ID,
} = require("../fixtures/testData");
const {
  connectTestDb,
  clearTestDb,
  disconnectTestDb,
} = require("../helpers/testDb");

async function registerAgent(userPayload) {
  const agent = request.agent(app);
  const res = await agent.post("/api/auth/register").send(userPayload);
  assert.equal(res.status, 201);
  return { agent, user: res.body.user };
}

describe("Intégration — Gestion des tâches (/api/tasks)", () => {
  before(async () => {
    await connectTestDb();
  });

  beforeEach(async () => {
    await clearTestDb();
  });

  after(async () => {
    await disconnectTestDb();
  });

  it("TI-11 : Les routes /api/tasks refusent toute requête non authentifiée (401)", async () => {
    const checks = await Promise.all([
      request(app).get("/api/tasks"),
      request(app).get(`/api/tasks/${NONEXISTENT_OBJECT_ID}`),
      request(app).post("/api/tasks").send(TEST_TASKS.aliceMinimal),
      request(app)
        .patch(`/api/tasks/${NONEXISTENT_OBJECT_ID}`)
        .send({ status: "done" }),
      request(app).delete(`/api/tasks/${NONEXISTENT_OBJECT_ID}`),
    ]);

    for (const res of checks) {
      assert.equal(res.status, 401);
      assert.deepEqual(res.body, { error: "Authentification requise" });
    }
  });

  it("TI-12 : POST /api/tasks crée une tâche complète, la persiste en base et la relie à l'utilisateur", async () => {
    const { agent, user } = await registerAgent(TEST_USERS.alice);

    const res = await agent.post("/api/tasks").send(TEST_TASKS.aliceFull);

    assert.equal(res.status, 201);
    assert.equal(res.body.title, TEST_TASKS.aliceFull.title);
    assert.equal(res.body.description, TEST_TASKS.aliceFull.description);
    assert.equal(res.body.status, TEST_TASKS.aliceFull.status);
    assert.equal(res.body.dueDate, "2026-12-20T00:00:00.000Z");
    assert.equal(res.body.user, user.id);
    assert.ok(res.body.createdAt);
    assert.ok(res.body.updatedAt);

    const stored = await Task.findById(res.body._id);
    assert.ok(stored);
    assert.equal(stored.user.toString(), user.id);
  });

  it("TI-13 : POST /api/tasks applique les valeurs par défaut lorsqu'on ne fournit que le titre", async () => {
    const { agent } = await registerAgent(TEST_USERS.alice);

    const res = await agent
      .post("/api/tasks")
      .send({ title: `  ${TEST_TASKS.aliceMinimal.title}  ` });

    assert.equal(res.status, 201);
    assert.equal(res.body.title, TEST_TASKS.aliceMinimal.title);
    assert.equal(res.body.description, "");
    assert.equal(res.body.status, "todo");
    assert.equal(res.body.dueDate, null);
  });

  it("TI-14 : POST /api/tasks rejette les données invalides (400)", async () => {
    const { agent } = await registerAgent(TEST_USERS.alice);

    const invalidCases = [
      [{ title: "" }, "Le titre est obligatoire"],
      [{ title: "   " }, "Le titre est obligatoire"],
      [{ title: "Tâche", description: 42 }, "Description invalide"],
      [{ title: "Tâche", status: "urgent" }, "Statut invalide"],
      [{ title: "Tâche", dueDate: "date-invalide" }, "Date invalide"],
      [{ title: "Tâche", dueDate: "   " }, "Date invalide"],
    ];

    for (const [payload, expectedError] of invalidCases) {
      const res = await agent.post("/api/tasks").send(payload);
      assert.equal(res.status, 400);
      assert.deepEqual(res.body, { error: expectedError });
    }
  });

  it("TI-15 : GET /api/tasks retourne uniquement les tâches de l'utilisateur connecté triées par date décroissante", async () => {
    const { agent: aliceAgent } = await registerAgent(TEST_USERS.alice);
    const { agent: bobAgent } = await registerAgent(TEST_USERS.bob);

    const first = await aliceAgent.post("/api/tasks").send(TEST_TASKS.aliceMinimal);
    await new Promise((resolve) => setTimeout(resolve, 15));
    const second = await aliceAgent.post("/api/tasks").send(TEST_TASKS.aliceFull);
    await bobAgent.post("/api/tasks").send(TEST_TASKS.bobPrivate);

    const aliceList = await aliceAgent.get("/api/tasks");
    assert.equal(aliceList.status, 200);
    assert.equal(aliceList.body.length, 2);
    assert.equal(aliceList.body[0]._id, second.body._id);
    assert.equal(aliceList.body[1]._id, first.body._id);

    const bobList = await bobAgent.get("/api/tasks");
    assert.equal(bobList.status, 200);
    assert.equal(bobList.body.length, 1);
    assert.equal(bobList.body[0].title, TEST_TASKS.bobPrivate.title);
  });

  it("TI-16 : GET /api/tasks/:id retourne le détail d'une tâche appartenant à l'utilisateur", async () => {
    const { agent } = await registerAgent(TEST_USERS.alice);
    const created = await agent.post("/api/tasks").send(TEST_TASKS.aliceFull);

    const res = await agent.get(`/api/tasks/${created.body._id}`);
    assert.equal(res.status, 200);
    assert.equal(res.body._id, created.body._id);
    assert.equal(res.body.title, TEST_TASKS.aliceFull.title);
  });

  it("TI-17 : GET /api/tasks/:id renvoie 400 sur ID malformé et 404 sur tâche inexistante ou d'un autre utilisateur", async () => {
    const { agent: aliceAgent } = await registerAgent(TEST_USERS.alice);
    const { agent: bobAgent } = await registerAgent(TEST_USERS.bob);
    const bobTask = await bobAgent.post("/api/tasks").send(TEST_TASKS.bobPrivate);

    const invalidIdRes = await aliceAgent.get(`/api/tasks/${INVALID_OBJECT_ID}`);
    assert.equal(invalidIdRes.status, 400);
    assert.deepEqual(invalidIdRes.body, { error: "Identifiant de tâche invalide" });

    const notFoundRes = await aliceAgent.get(`/api/tasks/${NONEXISTENT_OBJECT_ID}`);
    assert.equal(notFoundRes.status, 404);
    assert.deepEqual(notFoundRes.body, { error: "Tâche introuvable" });

    const otherUserRes = await aliceAgent.get(`/api/tasks/${bobTask.body._id}`);
    assert.equal(otherUserRes.status, 404);
    assert.deepEqual(otherUserRes.body, { error: "Tâche introuvable" });
  });

  it("TI-18 : PATCH /api/tasks/:id met à jour partiellement une tâche et actualise updatedAt", async () => {
    const { agent } = await registerAgent(TEST_USERS.alice);
    const created = await agent.post("/api/tasks").send(TEST_TASKS.aliceFull);

    await new Promise((resolve) => setTimeout(resolve, 15));

    const updated = await agent.patch(`/api/tasks/${created.body._id}`).send({
      title: "  Titre mis à jour  ",
      status: "done",
      dueDate: null,
    });

    assert.equal(updated.status, 200);
    assert.equal(updated.body.title, "Titre mis à jour");
    assert.equal(updated.body.description, TEST_TASKS.aliceFull.description);
    assert.equal(updated.body.status, "done");
    assert.equal(updated.body.dueDate, null);
    assert.notEqual(updated.body.updatedAt, created.body.updatedAt);
  });

  it("TI-19 : PATCH /api/tasks/:id rejette un ID invalide ou des modifications invalides (400)", async () => {
    const { agent } = await registerAgent(TEST_USERS.alice);
    const created = await agent.post("/api/tasks").send(TEST_TASKS.aliceMinimal);

    const badId = await agent
      .patch(`/api/tasks/${INVALID_OBJECT_ID}`)
      .send({ status: "doing" });
    assert.equal(badId.status, 400);
    assert.deepEqual(badId.body, { error: "Identifiant de tâche invalide" });

    const invalidUpdates = [
      [{}, "Aucune modification valide fournie"],
      [{ title: "   " }, "Titre invalide"],
      [{ description: 123 }, "Description invalide"],
      [{ status: "archived" }, "Statut invalide"],
      [{ dueDate: "pas-une-date" }, "Date invalide"],
    ];

    for (const [payload, expectedError] of invalidUpdates) {
      const res = await agent
        .patch(`/api/tasks/${created.body._id}`)
        .send(payload);
      assert.equal(res.status, 400);
      assert.deepEqual(res.body, { error: expectedError });
    }
  });

  it("TI-20 : PATCH /api/tasks/:id renvoie 404 et préserve les données si la tâche appartient à un autre utilisateur", async () => {
    const { agent: aliceAgent } = await registerAgent(TEST_USERS.alice);
    const { agent: bobAgent } = await registerAgent(TEST_USERS.bob);
    const bobTask = await bobAgent.post("/api/tasks").send(TEST_TASKS.bobPrivate);

    const res = await aliceAgent
      .patch(`/api/tasks/${bobTask.body._id}`)
      .send({ title: "Tentative de modification" });

    assert.equal(res.status, 404);
    assert.deepEqual(res.body, { error: "Tâche introuvable" });

    const untouched = await Task.findById(bobTask.body._id);
    assert.equal(untouched.title, TEST_TASKS.bobPrivate.title);
  });

  it("TI-21 : DELETE /api/tasks/:id supprime une tâche appartenant à l'utilisateur", async () => {
    const { agent } = await registerAgent(TEST_USERS.alice);
    const created = await agent.post("/api/tasks").send(TEST_TASKS.aliceMinimal);

    const delRes = await agent.delete(`/api/tasks/${created.body._id}`);
    assert.equal(delRes.status, 200);
    assert.deepEqual(delRes.body, { message: "Tâche supprimée avec succès" });

    const afterGet = await agent.get(`/api/tasks/${created.body._id}`);
    assert.equal(afterGet.status, 404);
    assert.equal(await Task.findById(created.body._id), null);
  });

  it("TI-22 : DELETE /api/tasks/:id renvoie 400 sur ID invalide et 404 sans supprimer la tâche d'un autre utilisateur", async () => {
    const { agent: aliceAgent } = await registerAgent(TEST_USERS.alice);
    const { agent: bobAgent } = await registerAgent(TEST_USERS.bob);
    const bobTask = await bobAgent.post("/api/tasks").send(TEST_TASKS.bobPrivate);

    const invalidIdRes = await aliceAgent.delete(
      `/api/tasks/${INVALID_OBJECT_ID}`,
    );
    assert.equal(invalidIdRes.status, 400);
    assert.deepEqual(invalidIdRes.body, { error: "Identifiant de tâche invalide" });

    const notFoundRes = await aliceAgent.delete(
      `/api/tasks/${NONEXISTENT_OBJECT_ID}`,
    );
    assert.equal(notFoundRes.status, 404);

    const forbiddenRes = await aliceAgent.delete(
      `/api/tasks/${bobTask.body._id}`,
    );
    assert.equal(forbiddenRes.status, 404);
    assert.ok(await Task.findById(bobTask.body._id));
  });
});
