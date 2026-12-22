import { PGlite } from "@electric-sql/pglite";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
const { up, down } = JSON.parse(execFileSync("php", ["tests/postgres.php"]));
const pg = new PGlite();
for (const sql of up) {
  if (/alter table.*encrypted_recipient/i.test(sql)) {
    await pg.exec("insert into sms_manager_messages(kind,dedup,local_day,scheduled_at) values ('test','legacy-row',current_date,0)");
    await pg.exec(sql);
    assert.equal((await pg.query("select encrypted_recipient from sms_manager_messages where dedup='legacy-row'")).rows[0].encrypted_recipient, null);
    await pg.exec("delete from sms_manager_messages where dedup='legacy-row'");
  } else {
    await pg.exec(sql);
  }
}
const insert =
  "insert into sms_manager_messages(kind,dedup,local_day,scheduled_at) values ('invoice','7:1:invoice',current_date,0) on conflict do nothing returning id";
assert.equal((await pg.query(insert)).rows.length, 1);
assert.equal((await pg.query(insert)).rows.length, 0);
const claim =
  "update sms_manager_messages set claimed_at=1 where dedup='7:1:invoice' and claimed_at is null returning id";
assert.equal((await pg.query(claim)).rows.length, 1);
assert.equal((await pg.query(claim)).rows.length, 0);
for (const sql of down) await pg.exec(sql);
await pg.close();
console.log("OK PostgreSQL migration, deduplication, claim and rollback");
