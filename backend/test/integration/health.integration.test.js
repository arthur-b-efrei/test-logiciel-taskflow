const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");

const app = require("../../app");

describe("Intégration — Santé de l'API (/api/health)", () => {
  it("TI-01 : GET /api/health retourne 200 et le statut ok", async () => {
    const response = await request(app).get("/api/health");

    assert.equal(response.status, 200);
    assert.match(response.headers["content-type"], /application\/json/);
    assert.deepEqual(response.body, { status: "ok" });
  });
});
