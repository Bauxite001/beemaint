import Link from "next/link";
import { Wordmark } from "@/components/Wordmark";

export function Setup() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-16">
      <Wordmark className="w-64" />
      <h1 className="display mt-12 text-[2.75rem]">The dashboard needs a database</h1>
      <p className="mt-4">The website is running on its built-in demonstration content. Connect Supabase to manage it from here.</p>
      <ol className="mt-8 grid list-decimal gap-4 pl-6">
        <li>Create a project at supabase.com.</li>
        <li>
          In its SQL editor, run <code>supabase/migrations/0001_schema.sql</code>, then <code>supabase/seed.sql</code> for the demonstration rooms.
        </li>
        <li>Under Authentication, turn off new sign-ups and add the owner as a user.</li>
        <li>
          Put the owner&apos;s email in <code>supabase/add-admin.sql</code> and run it.
        </li>
        <li>
          Copy <code>.env.example</code> to <code>.env.local</code>, fill in the two Supabase values and restart the website.
        </li>
      </ol>
      <p className="mt-8">The README explains each step in more detail.</p>
      <p className="mt-8">
        <Link href="/" className="button">
          Back to the website
        </Link>
      </p>
    </main>
  );
}
