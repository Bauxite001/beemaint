// Runs the real migration and seed in an in-memory Postgres and checks the security rules.
// npm run test:db
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

const db = new PGlite();
const file = (path) => readFileSync(path, "utf8");
let failed = 0;
const check = (name, pass) => {
  console.log(`${pass ? "ok  " : "FAIL"} ${name}`);
  if (!pass) failed += 1;
};
const as = (role, user, sql) =>
  db.transaction(async (tx) => {
    await tx.exec(`set local role ${role}; set local request.jwt.claim.sub = '${user ?? ""}';`);
    return tx.query(sql);
  });
const refused = (promise) => promise.then((r) => r.affectedRows === 0 && r.rows.length === 0, () => true);

await db.exec(file("scripts/lib/supabase-stub.sql"));
await db.exec(file("supabase/migrations/0001_schema.sql"));
await db.exec(file("supabase/seed.sql"));

const { rows: users } = await db.query("insert into auth.users (email) values ('owner@example.com'), ('stranger@example.com') returning id");
const [owner, stranger] = users.map((u) => u.id);
const added = await db.query(file("supabase/add-admin.sql"));
check("add-admin.sql adds the owner", added.rows.length === 1);

const count = async (role, user, table) => (await as(role, user, `select count(*)::int as n from ${table}`)).rows[0].n;
check("seed loads 11 projects", (await count("anon", null, "public.projects")) === 11);

await db.exec("insert into public.projects (slug, title) values ('draft', 'Draft')");
await db.exec("insert into public.testimonials (quote, name) values ('Unapproved', 'Test')");
check("visitors do not see draft projects", (await count("anon", null, "public.projects")) === 11);
check("visitors do not see draft testimonials", (await count("anon", null, "public.testimonials")) === 0);
check("signed-in strangers do not see drafts", (await count("authenticated", stranger, "public.projects")) === 11);
check("the owner sees drafts", (await count("authenticated", owner, "public.projects")) === 12);

const tables = ["site_settings", "categories", "designers", "projects", "services", "details", "testimonials", "before_after"];
const sets = { site_settings: "data = '{}'", categories: "sort = 9", designers: "sort = 9" };
for (const table of tables) {
  const update = `update public.${table} set ${sets[table] ?? "sort = 9"}`;
  check(`visitors cannot change ${table}`, await refused(as("anon", null, update)));
  check(`strangers cannot change ${table}`, await refused(as("authenticated", stranger, update)));
  check(`visitors cannot delete from ${table}`, await refused(as("anon", null, `delete from public.${table}`)));
  check(`strangers cannot delete from ${table}`, await refused(as("authenticated", stranger, `delete from public.${table}`)));
}
const insert = "insert into public.projects (slug, title, published) values ('new-room', 'New room', true) returning id";
check("visitors cannot add projects", await refused(as("anon", null, insert)));
check("strangers cannot add projects", await refused(as("authenticated", stranger, insert)));
check("the owner can add projects", (await as("authenticated", owner, insert)).rows.length === 1);
check("the owner can edit projects", (await as("authenticated", owner, "update public.projects set title = 'Room' where slug = 'new-room'")).affectedRows === 1);
check("the owner can delete projects", (await as("authenticated", owner, "delete from public.projects where slug = 'new-room'")).affectedRows === 1);

check("strangers cannot make themselves admin", await refused(as("authenticated", stranger, `insert into public.admins values ('${stranger}')`)));
check("nobody can read the admin list", await refused(as("authenticated", owner, "select * from public.admins")));

const upload = "insert into storage.objects (bucket_id, name) values ('media', 'a.jpg') returning id";
check("visitors cannot upload", await refused(as("anon", null, upload)));
check("strangers cannot upload", await refused(as("authenticated", stranger, upload)));
check("the owner can upload", (await as("authenticated", owner, upload)).rows.length === 1);
check("strangers cannot remove files", await refused(as("authenticated", stranger, "delete from storage.objects")));
check("the owner cannot write to other buckets", await refused(as("authenticated", owner, "insert into storage.objects (bucket_id, name) values ('other', 'a.jpg') returning id")));

check("a credit must be a real designer", await refused(as("authenticated", owner, "update public.projects set credit_ids = array[gen_random_uuid()] where slug = 'draft'")));
await as("authenticated", owner, "delete from public.designers where slug = 'designer-one'");
const left = await db.query("select count(*)::int as n from public.projects p where exists (select 1 from unnest(p.credit_ids) c where c not in (select id from public.designers))");
check("deleting a designer clears their credits", left.rows[0].n === 0);

console.log(failed ? `\n${failed} checks failed` : "\nAll checks passed");
process.exit(failed ? 1 : 0);
