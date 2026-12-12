import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";

import {
  authEnabled,
  isValidSession,
  passwordMatches,
  sessionToken,
  SESSION_COOKIE,
} from "../lib/auth.ts";

describe("auth", () => {
  const original = process.env.AUTH_PASSWORD;

  afterEach(() => {
    if (original === undefined) delete process.env.AUTH_PASSWORD;
    else process.env.AUTH_PASSWORD = original;
  });

  describe("без пароля (AUTH_PASSWORD не задатий)", () => {
    beforeEach(() => {
      delete process.env.AUTH_PASSWORD;
    });

    it("авторизація вимкнена: будь-яка сесія валідна", async () => {
      assert.equal(authEnabled(), false);
      assert.equal(await isValidSession(undefined), true);
      assert.equal(await isValidSession("хтось-навмисне"), true);
    });

    it("пароль не приймається", async () => {
      assert.equal(await passwordMatches("будь-що"), false);
      assert.equal(await passwordMatches(""), false);
    });
  });

  describe("з паролем", () => {
    beforeEach(() => {
      process.env.AUTH_PASSWORD = "секретний-пароль";
    });

    it("токен детермінований і валідний", async () => {
      assert.equal(await sessionToken(), await sessionToken());
      assert.equal(await await isValidSession(await sessionToken()), true);
    });

    it("чужий токен або відсутній cookie — відмова", async () => {
      assert.equal(await isValidSession(undefined), false);
      assert.equal(await isValidSession(""), false);
      assert.equal(await isValidSession("fake-token-value"), false);
      assert.equal(await isValidSession(await sessionToken() + "x"), false);
    });

    it("passwordMatches: лише точний пароль", async () => {
      assert.equal(await passwordMatches("секретний-пароль"), true);
      assert.equal(await passwordMatches("секретний-парол"), false);
      assert.equal(await passwordMatches("секретний-парольx"), false);
      assert.equal(await passwordMatches(""), false);
    });

    it("cookie має зрозуміле імʼя", async () => {
      assert.equal(SESSION_COOKIE, "aml_session");
    });
  });
});