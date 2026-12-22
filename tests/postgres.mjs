import { PGlite } from "@electric-sql/pglite";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
const { up, down } = JSON.parse(execFileSync("php", ["tests/postgres.php"]));
const pg = new PGlite();
for (const sql of up) await pg.exec(sql);
const insert =
  "insert into sms_manager_messages(kind,dedup,local_day,scheduled_at) values ('invoice','7:1:invoice',current_date,0) on conflict do nothing returning id";
assert.equal((await pg.query(insert)).rows.length, 1);
assert.equal((await pg.query(insert)).rows.length, 0);
const claim =
  "update sms_manager_messages set claimed_at=1 where id=1 and claimed_at is null returning id";
assert.equal((await pg.query(claim)).rows.length, 1);
assert.equal((await pg.query(claim)).rows.length, 0);
for (const sql of down) await pg.exec(sql);
await pg.close();
console.log("OK PostgreSQL migration, deduplication, claim and rollback");
