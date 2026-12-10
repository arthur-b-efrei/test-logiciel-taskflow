const { describe, it, before, after, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const bcrypt = require("bcryptjs");

const app = require("../../app");
const User = require("../../models/User");
const { TEST_USERS, BOUNDARY_USERS } = require("../fixtures/testData");
const {
  connectTestDb,
  clearTestDb,
  disconnectTestDb,
} = require("../helpers/testDb");

describe("Intégration — Authentification (/api/auth)", () => {
  before(async () => {
    await connectTestDb();
  });

  beforeEach(async () => {
    await clearTestDb();
  });

  after(async () => {
    await disconnectTestDb();
  });

  it("TI-02 : POST /api/auth/register crée un compte, hache le mot de passe et pose le cookie HttpOnly", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send(TEST_USERS.alice);

    assert.equal(response.status, 201);
    assert.equal(response.body.message, "Compte créé avec succès");
    assert.equal(response.body.user.name, TEST_USERS.alice.name);
    assert.equal(response.body.user.email, TEST_USERS.alice.email);
    assert.equal(response.body.user.password, undefined);

    const setCookie = response.headers["set-cookie"] || [];
    const authCookie = setCookie.find((c) => c.startsWith("taskflow_token="));
    assert.ok(authCookie, "Le cookie taskflow_token doit être défini");
    assert.match(authCookie, /HttpOnly/i);
    assert.match(authCookie, /SameSite=Lax/i);

    const storedUser = await User.findOne({ email: TEST_USERS.alice.email }).select(
      "+password",
    );
    assert.ok(storedUser, "L'utilisateur doit être enregistré en base");
    assert.notEqual(storedUser.password, TEST_USERS.alice.password);
    assert.equal(
      await bcrypt.compare(TEST_USERS.alice.password, storedUser.password),
      true,
    );
  });

  it("TI-03 : POST /api/auth/register normalise le nom et l'adresse email", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send(TEST_USERS.unnormalized);

    assert.equal(response.status, 201);
    assert.equal(response.body.user.name, "Claire Moreau");
    assert.equal(response.body.user.email, "claire.test@taskflow.local");
  });

  it("TI-04 : POST /api/auth/register refuse un email déjà utilisé (409, insensible à la casse)", async () => {
    const first = await request(app)
      .post("/api/auth/register")
      .send(TEST_USERS.alice);
    assert.equal(first.status, 201);

    const duplicate = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Autre Alice",
        email: TEST_USERS.alice.email.toUpperCase(),
        password: "AutrePassword123!",
      });

    assert.equal(duplicate.status, 409);
    assert.deepEqual(duplicate.body, { error: "Cet email est déjà utilisé" });
    assert.equal(await User.countDocuments(), 1);
  });

  it("TI-05 : POST /api/auth/register valide les cas limites et rejette les données invalides (400)", async () => {
    const invalidPayloads = [
      BOUNDARY_USERS.invalidEmail,
      BOUNDARY_USERS.tooShortPassword7Chars,
      BOUNDARY_USERS.tooLongPassword73Bytes,
      BOUNDARY_USERS.tooLongName101Chars,
      { name: "   ", email: "vide@taskflow.local", password: "Password123!" },
    ];

    for (const payload of invalidPayloads) {
      const res = await request(app).post("/api/auth/register").send(payload);
      assert.equal(res.status, 400);
      assert.ok(res.body.error);
    }

    const minRes = await request(app)
      .post("/api/auth/register")
      .send(BOUNDARY_USERS.minPassword8Chars);
    assert.equal(minRes.status, 201);

    const maxRes = await request(app)
      .post("/api/auth/register")
      .send(BOUNDARY_USERS.maxPassword72Bytes);
    assert.equal(maxRes.status, 201);
  });

  it("TI-06 : POST /api/auth/login authentifie un utilisateur existant et renvoie un cookie valide", async () => {
    await request(app).post("/api/auth/register").send(TEST_USERS.alice);

    const response = await request(app).post("/api/auth/login").send({
      email: `  ${TEST_USERS.alice.email.toUpperCase()}  `,
      password: TEST_USERS.alice.password,
    });

    assert.equal(response.status, 200);
    assert.equal(response.body.message, "Connexion réussie");
    assert.equal(response.body.user.email, TEST_USERS.alice.email);
    assert.equal(response.body.user.password, undefined);

    const setCookie = response.headers["set-cookie"] || [];
    assert.ok(setCookie.some((c) => c.startsWith("taskflow_token=")));
  });

  it("TI-07 : POST /api/auth/login renvoie 401 pour un mauvais mot de passe ou un email inconnu", async () => {
    await request(app).post("/api/auth/register").send(TEST_USERS.alice);

    const wrongPassword = await request(app).post("/api/auth/login").send({
      email: TEST_USERS.alice.email,
      password: "MauvaisPassword999!",
    });
    assert.equal(wrongPassword.status, 401);
    assert.deepEqual(wrongPassword.body, { error: "Identifiants incorrects" });

    const unknownEmail = await request(app).post("/api/auth/login").send({
      email: "inconnu@taskflow.local",
      password: TEST_USERS.alice.password,
    });
    assert.equal(unknownEmail.status, 401);
    assert.deepEqual(unknownEmail.body, { error: "Identifiants incorrects" });
  });

  it("TI-08 : POST /api/auth/login renvoie 400 si email ou mot de passe manquant ou non-chaîne", async () => {
    for (const payload of [
      {},
      { email: TEST_USERS.alice.email },
      { password: TEST_USERS.alice.password },
      { email: { $ne: "" }, password: TEST_USERS.alice.password },
    ]) {
      const res = await request(app).post("/api/auth/login").send(payload);
      assert.equal(res.status, 400);
      assert.deepEqual(res.body, { error: "Email et mot de passe requis" });
    }
  });

  it("TI-09 : GET /api/auth/me renvoie l'utilisateur avec session valide et 401 sans session ou avec token invalide", async () => {
    const agent = request.agent(app);
    await agent.post("/api/auth/register").send(TEST_USERS.alice);

    const validRes = await agent.get("/api/auth/me");
    assert.equal(validRes.status, 200);
    assert.equal(validRes.body.user.email, TEST_USERS.alice.email);
    assert.equal(validRes.body.user.name, TEST_USERS.alice.name);

    const noCookieRes = await request(app).get("/api/auth/me");
    assert.equal(noCookieRes.status, 401);
    assert.deepEqual(noCookieRes.body, { error: "Non authentifié" });

    const badCookieRes = await request(app)
      .get("/api/auth/me")
      .set("Cookie", ["taskflow_token=jeton.invalide.test"]);
    assert.equal(badCookieRes.status, 401);
    assert.deepEqual(badCookieRes.body, { error: "Session invalide ou expirée" });
  });

  it("TI-10 : POST /api/auth/logout efface le cookie et invalide l'accès ultérieur à /api/auth/me", async () => {
    const agent = request.agent(app);
    await agent.post("/api/auth/register").send(TEST_USERS.alice);

    const logoutRes = await agent.post("/api/auth/logout");
    assert.equal(logoutRes.status, 200);
    assert.deepEqual(logoutRes.body, { message: "Déconnexion réussie" });

    const meAfterLogout = await agent.get("/api/auth/me");
    assert.equal(meAfterLogout.status, 401);
  });
});
