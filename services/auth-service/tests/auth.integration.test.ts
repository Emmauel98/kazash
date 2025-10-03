import request from "supertest";
import { createApp, connectDb } from "../src/app";
import mongoose from "mongoose";
import { User } from "../src/models/User";

let app: any;

beforeAll(async () => {
  process.env.MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/kazash-auth-test";
  await connectDb();
  app = createApp();
});

afterAll(async () => {
  await mongoose.connection.db.dropDatabase();
  await mongoose.disconnect();
});

describe("Auth flow", () => {
  it("register -> login -> me -> refresh -> logout", async () => {
    const email = `test${Date.now()}@example.com`;
    const pw = "StrongPass1!";

    const reg = await request(app).post("/auth/register").send({ email, password: pw });
    expect(reg.status).toBe(200);
    expect(reg.body.accessToken).toBeDefined();
    expect(reg.body.refreshToken).toBeDefined();

    const { accessToken, refreshToken } = reg.body;

    const me = await request(app).get("/auth/me").set("Authorization", `Bearer ${accessToken}`);
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe(email);

    const ref = await request(app).post("/auth/refresh").send({ refreshToken });
    expect(ref.status).toBe(200);
    expect(ref.body.accessToken).toBeDefined();
    expect(ref.body.refreshToken).toBeDefined();

    const out = await request(app).post("/auth/logout").send({ refreshToken: ref.body.refreshToken });
    expect(out.status).toBe(200);
    expect(out.body.ok).toBe(true);
  });
});
