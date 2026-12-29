// Turns src/content/demo.json into supabase/seed.sql. Run with: npm run seed
import { readFileSync, writeFileSync } from "node:fs";

const demo = JSON.parse(readFileSync("src/content/demo.json", "utf8"));
const text = (value) => `'${value.replaceAll("'", "''")}'`;
const sql = (key, value) => {
  if (value === null) return "null";
  if (key === "credit_ids") return value.length ? `array[${value.map(text).join(",")}]::uuid[]` : "'{}'::uuid[]";
  if (typeof value === "object") return `${text(JSON.stringify(value))}::jsonb`;
  return typeof value === "string" ? text(value) : String(value);
};

let out = `-- Demonstration content, generated from src/content/demo.json.
-- Run once, after migrations/0001_schema.sql, to edit or delete the demo rooms in the dashboard.

insert into public.site_settings (id, data) values (1, ${sql("data", demo.settings)})
  on conflict (id) do nothing;
`;
for (const table of ["categories", "designers", "projects", "services", "details"]) {
  out += "\n";
  for (const row of demo[table]) {
    const keys = Object.keys(row);
    out += `insert into public.${table} (${keys.join(", ")}) values (${keys.map((k) => sql(k, row[k])).join(", ")}) on conflict (id) do nothing;\n`;
  }
}
writeFileSync("supabase/seed.sql", out);
console.log("supabase/seed.sql written");
