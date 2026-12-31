# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Website for Baqiyatullah Welfare Foundation (an orphanage/school in Islamabad). Next.js 16.5 (App Router) + React 19 + Tailwind v4, with form submissions stored in Supabase. Deployed on Vercel.

**Next.js 16.5 differs from your training data.** As `AGENTS.md` says, read the relevant guide in `node_modules/next/dist/docs/` before writing Next.js code. `next.config.ts` enables `cacheComponents` and `partialPrefetching`, so check the caching/prerendering docs before you add dynamic APIs (`cookies()`, `headers()`, `searchParams`) or data fetching.

## Commands

```
npm run dev          # http://localhost:3000
npm run build
npm run lint         # eslint flat config (eslint.config.mjs); single file: npx eslint app/[lang]/page.tsx
npx tsc --noEmit     # typecheck (no script; needs the PageProps/LayoutProps types from `npx next typegen`, dev or build)
```

There is no test suite.

## Architecture

### Two languages: `/en` (default, LTR) and `/ur` (RTL)

- Every page lives under `app/[lang]/`. `app/[lang]/layout.tsx` is the root layout: it renders `<html lang dir>` from the param, exports `generateStaticParams` (required with `cacheComponents`), and calls `notFound()` for anything other than `en` / `ur`. All 8 public pages are prerendered for both languages.
- `proxy.ts` (this Next.js version's name for middleware) redirects paths without a language prefix: `/` → `/en`, `/donate` → `/en/donate`, or to `/ur/...` if the `lang` cookie says so. It never redirects based on `Accept-Language`. `/admin` is excluded; there the proxy only refreshes the admin session.
- `lib/i18n.ts` holds `languages`, `Lang`, `isLang`, `dirOf`, `localize(lang, path)` (build every internal link with it), `switchLangPath` and `alternatesFor` (used in each page's `generateMetadata` for canonical + hreflang). `lib/lang-cookie.ts` is client-only cookie code for `LanguageSwitcher` (header pill, full page load so `lang`/`dir` change) and `LanguageBanner` (first-visit prompt on English pages; it never auto-redirects).

### Content

- **Published content comes from Supabase, with the code files as defaults.** `loadContent(params)` (`lib/content/index.ts`) is the only entry point: it reads `content_published` through the cached `getPublished()` (tag `content`) and lays it over the defaults with `buildContent` (`merge.ts`). Missing or invalid values, or an unreachable Supabase, fall back to the defaults, so the site always builds.
- **What admins can edit is defined in `lib/content/schema.ts`** (sections, groups, fields). When you add copy to `en.ts`/`ur.ts`, add a field there too. `editable.ts` validates (`cleanSection`) both on save and on read.
- `shared.ts` is the fallback for payment details: update it whenever the published bank or wallet details change.
- **Default copy lives in `lib/content/en.ts` and `lib/content/ur.ts`**, which have the same shape (`en` is typed as `Content = typeof ur`, so a missing key is a type error). Numbers that are the same in both (phones, email, bank, wallets) are in `lib/content/shared.ts`. Pages call `const { lang, t } = await loadContent(params)` from `@/lib/content`; client components get the strings they need as props (`text`, `labels`, …). Nothing may hardcode visible text, including form labels (`t.forms`). `en.ts` is an AI translation awaiting client review.
- Each page's headings, intro lines and image paths are in a per-page object at the bottom of each file (`homePage`, …, `contactPage`) with `title` / `highlight` / `badge` / `metaTitle`. An empty `badge` or `sub` (used in `en.ts` where it would repeat the title) is not rendered.
- **`value` fields are stored in the database**: `donationTypes[].value`, `forms.admission.fatherStatusOptions[].value` (admin display of old rows), `forms.admission.fatherAliveOptions[].value`, `forms.admission.classOptions[].value`, `forms.admission.centreOptions[].value`, `forms.donation.methods[].value`, `forms.contact.kinds[].value`. They are identical in both files; only `label` is translated. Don't change them, and never expose them in the admin panel.
- **Images** are uploads in the Supabase `site-media` bucket (the only remote host `next/image` accepts) or static files in `public/images/`, referenced by path strings (`"/images/x.jpg"`) from both content files, and rendered with `next/image`. In this Next.js version the `priority` prop is deprecated: use `preload` (LCP images) or `loading="eager"`.

### UI

- **Shared presentational pieces** are in `components/ui.tsx`: `Icon` (a name → SVG-path map; `objectives[].icon` and `pillars[].icon` in content refer to these names), `Arrow`, `Ltr`, `ArabicText`, `Badge`, `SectionTitle` and `Highlight`, `PageHero`, `Button`, `DonateCta`, `GivingCard`, `HadithBlock`, `QuoteCards`, `Photo`, `CheckList`. It imports only `type Content`, never content values, because client components import it. Every inner page starts with `<PageHero>`, which shows a photo banner with a breadcrumb.
- **Theme colors and fonts** are defined in the `@theme` block of `app/globals.css`:
  - colours: `brand-*` (teal scale; `brand-900` is the deep teal used for dark sections and the footer), `crimson-600/700` (**only for Donate**; other main buttons are teal, `<Button>`'s default), `gold-300` (highlighted words on dark backgrounds), `mint` (page background), `ink`, `muted`;
  - `rounded-btn` sets the 10px radius used on buttons.
  - Tailwind v4 is wired through the `@tailwindcss/turbopack` loader in `next.config.ts`. There is no `postcss.config` and no `tailwind.config`.
- **Donate** is `<Button variant="donate">`. The header button is always visible, and `DonateBar` is the phone-only bar under `<main>`. The bar is `sticky`, not `fixed`, so it stops above the footer. It isn't rendered on `/donate` and `/admission`, and hides while the language banner is open, a field has focus, or a form is on screen (any new form on another page must call `useHideDonateBar(ref)`). The heartbeat (`.heart-beat` in `globals.css`) is CSS only and off for reduced motion; the parent link needs the `donate-link` class so it stops on hover and focus.
- **Dark sections** carry the `on-dark` class, which switches the focus ring to gold.

### Fonts per language

- Fonts come from `next/font/google` in `app/[lang]/layout.tsx`. Inter is preloaded; Noto Nastaliq Urdu and Noto Naskh Arabic use `preload: false`, so English pages don't download them.
- English: `font-sans` and `font-display` are Inter. Urdu: `html[lang="ur"]` in `globals.css` switches both to Noto Nastaliq Urdu. Naskh is used only for Arabic (`[lang="ar"]`, which `ArabicText` adds to Quran/hadith runs) and Urdu form inputs. `font-urdu` is for the few Urdu words shown on English pages (switcher pill, banner).
- **Nastaliq needs extra vertical room.** On Urdu pages `globals.css` sets `--tw-leading: 2` on everything except `.latin` / `.font-latin` / Arabic, so `text-sm`, `text-lg` etc. no longer use their tight built-in line-heights, and `.font-display` gets 1.8. Keep the `rtl:pb-2` / `rtl:leading-*` classes on headings, buttons and `line-clamp` text, or descenders get clipped. Custom CSS lives in `@layer base` / `@layer components` so Tailwind utilities can still override it.

### Direction (one component, both directions)

- Use logical classes only: `ms/me`, `ps/pe`, `start-*/end-*`, `text-start/end`, `border-s/e`, `rounded-s/e`. No `left`/`right`/`ml`/`pr`/`text-right`. Use the `rtl:` / `ltr:` variants for anything else (e.g. gradient direction). In Tailwind 4.3 `rtl:` also matches `:lang(ur)` / `:lang(ar)` ancestors.
- Never type arrow characters. `<Arrow />` points forward in reading direction (→ in English, ← in Urdu) via `rtl:rotate-180`; `<Arrow back />` points backward. In the `Gallery` lightbox, the "next" key is ArrowRight in LTR and ArrowLeft in RTL.
- Numbers, phones, IBAN, CNIC, emails and tracking numbers must render LTR inside Urdu pages: wrap them in `<Ltr>` or give them the `.latin` class (`direction: ltr; unicode-bidi: isolate`, Inter font).

### Forms → Supabase

- `AdmissionForm`, `DonationForm` and `ContactForm` are client components. Each calls `saveForm(table, data)` from `lib/supabase.ts`, which inserts straight from the browser using the public anon key. The public forms use no API routes or server actions.
- **Demo mode:** if `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` are missing (copy `.env.example` to `.env.local`), `supabase` is `null`. `saveForm` then fakes success with `{ ok: true, demo: true }`, and the forms show a demo notice.
- **Schema and RLS:** these are defined in `supabase/schema.sql`, which is run manually in the Supabase SQL editor. The tables are `admissions`, `donations` and `messages`. The `anon` role may **only insert**, with checks `status = 'Pending'` (admissions) and `verified = false` (donations). So:
  - never chain `.select()` after an insert, because anon has no read access;
  - don't send `status` or `verified` values other than the defaults;
  - if you add or rename a form field, update `schema.sql` as well.
- Admission tracking numbers (`BWF-YY-NNNNN`) are generated client-side by `submitOnce` in `lib/admission.ts`.
- Existing databases are upgraded with `supabase/admission-update.sql`; `schema.sql` and `admin.sql` already include it for new ones. Keep all three in step.
- `.github/workflows/keep-alive.yml` pings `rest/v1/content_published` every 3 days so the free Supabase project doesn't pause (`messages` returns 401 to anon). Renaming that table breaks the workflow.

### Admission form and uploaded documents

- `lib/admission.ts` holds the fixed values (classes, test centres, father status, document kinds, bucket name). The SQL repeats them in CHECK constraints and the storage policy, so a new class or centre also needs a SQL change.
- Order in `AdmissionForm`: validate, upload files (`lib/upload.ts`, straight to Storage with XHR for progress), then insert the row with the file paths. Success is shown only after the row is saved. Uploaded files are not sent again on retry, and the unique `submission_id` stops a lost reply from creating a second row.
- `current_class`, `previous_school`, `guardian_cnic` and `notes` belong to the old form: no longer sent, still shown in the admin panel. `guardian_phone` is the contact number. `guardian_name` is NOT NULL, so the father's name with relation `Father` is saved when he is alive and no guardian is given.
- Labels have no `*`; the form adds it to required fields.
- **`admission-documents` is a private bucket with children's documents.** Never make it public and never use `site-media` for them. Anon may only insert `<random uuid>/<kind>.<ext>`; only owners can read, and restrictive policies keep it closed even if a broad policy is added. The admin panel opens files with `openDocument` (60-second signed URL). Never put names, B-Form or CNIC numbers in paths, URLs or logs, and never send paths to the browser or the CSV.
- `supabase/test-documents.mjs` checks these rules against the real project.
- The blank paper form is `public/forms/admission-form.pdf` (the client's file: don't edit or regenerate it).

### Admin panel (`/admin`)

- `app/admin/` has its own root layout (English, noindex). Pages behind login are in `app/admin/(panel)/`; UI is in `components/admin/`, server code in `lib/admin/`. Labels are plain English with Urdu help through `UrduHelp`. Admin strings are inline, not in the content files.
- **Every page and every server action calls `requireAdmin()` or `requireAdmin("owner")` first** (content sections use `guardSection`). `proxy.ts` is only a first filter; RLS is the real protection. Editors manage content; owners also manage admissions, donations, messages, payment details, users and the activity log.
- `adminClient()` (`lib/admin/session.ts`) uses the logged-in user's httpOnly cookie. Never use the `service_role` key. The public client in `lib/supabase.ts` keeps no session, so public forms stay `anon` while an admin is logged in.
- **Children's data:** never cache it, log it, or put it in a URL or page title. Searches go through RPCs (POST); admissions use `search_admission_forms` (`search_admissions` is the older version, kept for compatibility). CSV cells go through `csvCell` (formula injection).
- **Publishing:** drafts are in `content_drafts` (with a `revision` for conflicts). The `publish_section` RPC writes a version and the live row, then `updateTag("content")` refreshes both languages. Payment also needs a password entered in the last 5 minutes, which the database checks. Restoring a version only creates a draft.
- **Preview** uses Draft Mode, but drafts are shown only when the admin session is also valid (`lib/admin/drafts.ts`).
- `supabase/admin.sql` holds the admin tables, RLS, RPCs, audit triggers and storage policies. Run it manually after `schema.sql`; keep it additive and safe to run again.
- Next.js keeps earlier pages mounted but hidden, so use `useId()` for form field ids in admin components.

## Conventions

- Code comments and the README are written in Roman Urdu for the maintainer. Public UI strings live in the content files (Urdu script in `ur.ts`, English in `en.ts`). Match the surrounding style.
- Use the `@/*` import alias, which maps to the repo root.
