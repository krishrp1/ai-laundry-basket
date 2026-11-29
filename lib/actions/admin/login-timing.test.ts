import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import bcrypt from "bcryptjs";

const source = readFileSync(join(process.cwd(), "lib/actions/admin/auth.ts"), "utf8");

test("admin login runs bcrypt before deciding, even for an unknown email", () => {
  const login = source.slice(source.indexOf("export async function loginAdmin"));
  const compareAt = login.indexOf("bcrypt.compare(");
  const firstReject = login.indexOf("if (!admin");
  assert.ok(compareAt > 0 && firstReject > compareAt, "bcrypt.compare must run before any 'no such admin' return");
});

test("the dummy hash is a real cost-12 bcrypt hash that matches nothing typed", async () => {
  const hash = source.match(/DUMMY_HASH = "([^"]+)"/)?.[1] ?? "";
  assert.equal(bcrypt.getRounds(hash), 12);
  assert.equal(await bcrypt.compare("password", hash), false);
});
