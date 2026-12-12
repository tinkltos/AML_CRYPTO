import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { pluralUA, countLessons, getTrack, getTracks } from "../lib/content.ts";

describe("pluralUA", () => {
  it("1 -> одна форма", () => {
    assert.equal(pluralUA(1, "урок", "уроки", "уроків"), "1 урок");
    assert.equal(pluralUA(21, "модуль", "модулі", "модулів"), "21 модуль");
    assert.equal(pluralUA(101, "урок", "уроки", "уроків"), "101 урок");
  });

  it("2-4 -> few", () => {
    assert.equal(pluralUA(2, "урок", "уроки", "уроків"), "2 уроки");
    assert.equal(pluralUA(3, "урок", "уроки", "уроків"), "3 уроки");
    assert.equal(pluralUA(24, "урок", "уроки", "уроків"), "24 уроки");
  });

  it("5-14, 11-14 -> many", () => {
    assert.equal(pluralUA(5, "урок", "уроки", "уроків"), "5 уроків");
    assert.equal(pluralUA(0, "урок", "уроки", "уроків"), "0 уроків");
    assert.equal(pluralUA(11, "урок", "уроки", "уроків"), "11 уроків");
    assert.equal(pluralUA(12, "урок", "уроки", "уроків"), "12 уроків");
    assert.equal(pluralUA(14, "урок", "уроки", "уроків"), "14 уроків");
    assert.equal(pluralUA(111, "урок", "уроки", "уроків"), "111 уроків");
    assert.equal(pluralUA(25, "урок", "уроки", "уроків"), "25 уроків");
  });
});

describe("content helpers", () => {
  it("countLessons >= 9 (AML має a1+a2+a3)", () => {
    const { total } = countLessons();
    assert.ok(total >= 9, `уроків: ${total}`);
  });

  it("getTrack_для_невідомого_id -> undefined", () => {
    assert.equal(getTrack("nope"), undefined);
  });

  it("кожен_трек_має_опис", () => {
    for (const t of getTracks()) {
      assert.ok(t.title.length > 3);
      assert.ok((t.description ?? "").length > 10);
    }
  });
});