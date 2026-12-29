# Beemmainteriors

Website and private dashboard for Beemmainteriors, an interior design and decoration studio.
Built with Next.js, React, TypeScript, Tailwind CSS, GSAP with ScrollTrigger, Lenis and Supabase.

## Run it on your computer

You need [Node.js](https://nodejs.org) 20.9 or newer.

```
npm install
npm run dev
```

Open http://localhost:3000. The website works straight away on its demonstration content. No database is needed to look at it.

`/admin` shows setup steps until Supabase is connected.

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the website for development |
| `npm run build`, then `npm start` | Builds and runs the finished version. Judge speed and smoothness here, not in `dev` |
| `npm run lint` | Checks the code style |
| `npm run typecheck` | Checks the types |
| `npm run test:db` | Runs the database file in memory and checks who can read and change what |
| `npm run seed` | Rewrites `supabase/seed.sql` after you edit `src/content/demo.json` |

## Before you show it to the client

All 11 projects are demonstrations. They use the Unsplash photographs supplied for the pitch, and every one is labelled. These need real information:

- [ ] Both designers' names and profiles. The website says "Designer one" and "Designer two".
- [ ] Which designer did which project. The current credits are samples.
- [ ] The six services and their descriptions, confirmed by the business.
- [ ] Real project photographs.
- [ ] Email, address and Instagram, if they should appear. They are empty and hidden.

Testimonials and "Before and after" stay hidden until real ones are added in the dashboard.

## Connect the dashboard

1. **Create a project** at [supabase.com](https://supabase.com).
2. **Create the tables.** In the SQL editor, paste and run `supabase/migrations/0001_schema.sql`. Then run `supabase/seed.sql` if you want the demonstration rooms in the dashboard.
3. **Close public sign-up.** Under Authentication, in the sign-in settings, turn off "Allow new users to sign up".
4. **Add the owner.** Under Authentication > Users, choose Add user, enter an email and a strong password, and tick "Auto confirm user".
5. **Make them an administrator.** Put that email in `supabase/add-admin.sql` and run it. One returned row means it worked. Repeat steps 4 and 5 for a second person.
6. **Add the keys.** Copy `.env.example` to `.env.local`. Fill in the project URL and the publishable (or older "anon") key. Restart `npm run dev`.
7. **Sign in** at http://localhost:3000/admin.

Never put a secret or `service_role` key in this project. Nothing here needs one.

If a password is forgotten, change it in Supabase under Authentication > Users.

### What the owner can do there

| Page | Use |
| --- | --- |
| Projects | Add, edit, delete, order, hide and feature projects. Upload photographs, choose the cover, set labels, credit one designer or both |
| Categories | The filters on the Work page |
| Designers | Names, profiles and photographs |
| Services | Names and descriptions |
| Details gallery | Close views at the end of the Work page |
| Before and after | Pairs of the same room, with a sliding wall between them |
| Testimonials | Real client words only |
| Website text | Headline words, opening photographs, introduction, WhatsApp number and message, contact details |

Large photographs are resized before upload. iPhone HEIC photographs need exporting as JPG first. Click a photograph to set its focal point, the part that stays visible when it is cropped on phones.

Changes appear on the website straight after saving.

## Replace the demonstration content without a database

- Text and projects: `src/content/demo.json`
- Photographs: `public/demo`. Keep the file name, or change `path`, `width` and `height` in the JSON file.
- Sharing picture: `public/og.jpg`, 1200 by 630 pixels

Once Supabase is connected, the website reads from it and ignores the projects in this file.

## How it is organised

```
src/app/(site)         Public pages: home, work, project, designers, services, contact
src/app/admin          Dashboard pages and sign-in
src/components         Public sections. Opening, Hero, Layers, FeaturedRooms, WorkGallery…
src/components/admin   Dashboard forms
src/content            Demonstration content and the wordmark outlines
src/lib                Content loading, Supabase, WhatsApp links, motion setup
src/proxy.ts           Protects /admin and keeps the session fresh
supabase               Tables, security rules, demonstration data, add-admin
brand                  The wordmark as SVG files
```

Colours and type are set at the top of `src/app/globals.css`. Headline width is the `--w` value: 75% is closed, 125% is open.

## Security

- Only people in the `admins` table can change anything. Signing in is not enough.
- The database enforces this with Row Level Security, whatever the browser asks for. Hidden items are never sent to visitors.
- The photo store accepts uploads from administrators only, images only, up to 15 MB each.
- The enquiry form stores nothing. It opens WhatsApp with the message ready.

## When you deploy

Set the three values from `.env.example` in your hosting account, with `NEXT_PUBLIC_SITE_URL` as the final address. Set them before building, because Next.js writes them into the pages. The host must run Next.js with Node.js. A plain file host is not enough for the dashboard.

## Motion

The opening plays every time the homepage is loaded or reloaded, but not when a visitor returns to it from another page. Any click, key or scroll skips it. Visitors who ask their device for less motion get no opening, no pinned scenes and no sliding walls. Phones and tablets scroll and swipe normally.

## Fonts and photographs

Mona Sans and Newsreader are used under the SIL Open Font License, included in `src/fonts`. The demonstration photographs came from Unsplash. Check its licence before using them beyond the pitch.
