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
    if (/create table.*sms_manager_invoice_dedup/i.test(sql)) {
      await pg.exec("insert into sms_manager_messages(kind,dedup,local_day,scheduled_at) values ('invoice','old:1:invoice',current_date,0)");
    }
    await pg.exec(sql);
  }
}
assert.equal((await pg.query("select max_messages,max_days from sms_manager_retention where id=1")).rows[0].max_messages, 500);
assert.equal((await pg.query("select dedup from sms_manager_invoice_dedup where dedup='old:1:invoice'")).rows.length, 1);
await pg.exec("delete from sms_manager_messages where dedup='old:1:invoice'");
assert.equal((await pg.query("insert into sms_manager_invoice_dedup(dedup) values ('old:1:invoice') on conflict do nothing returning dedup")).rows.length, 0);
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
