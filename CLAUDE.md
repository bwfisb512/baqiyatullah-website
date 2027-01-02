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
- **`value` fields are stored in the database**: `donationTypes[].value`, `forms.admission.fatherStatusOptions[].value` (admin display of old rows), `forms.admission.fatherAliveOptions[].value`, `forms.admission.genderOptions[].value`, `forms.admission.motherAliveOptions[].value`, `forms.donation.methods[].value`, `forms.contact.kinds[].value`. They are identical in both files; only `label` is translated. Don't change them, and never expose them in the admin panel.
- **Images** are uploads in the Supabase `site-media` bucket (the only remote host `next/image` accepts) or static files in `public/images/`, referenced by path strings (`"/images/x.jpg"`) from both content files, and rendered with `next/image`. In this Next.js version the `priority` prop is deprecated: use `preload` (LCP images) or `loading="eager"`.

### UI

- **Shared presentational pieces** are in `components/ui.tsx`: `Icon` (a name → SVG-path map; `objectives[].icon` and `pillars[].icon` in content refer to these names), `Arrow`, `Ltr`, `ArabicText`, `Badge`, `SectionTitle` and `Highlight`, `PageHero`, `Button`, `DonateCta`, `GivingCard`, `HadithBlock`, `QuoteCards`, `Photo`, `CheckList`. It imports only `type Content`, never content values, because client components import it. Every inner page starts with `<PageHero>`, which shows a photo banner with a breadcrumb.
- **Theme colors and fonts** are defined in the `@theme` block of `app/globals.css`:
  - colours: `brand-*` (teal scale; `brand-900` is the deep teal used for dark sections and the footer), `crimson-600/700` (**only for Donate**; other main buttons are teal, `<Button>`'s default), `gold-300` (highlighted words on dark backgrounds), `mint` (page background), `ink`, `muted`;
  - `rounded-btn` sets the 10px radius used on buttons.
  - Tailwind v4 is wired through the `@tailwindcss/turbopack` loader in `next.config.ts`. There is no `postcss.config` and no `tailwind.config`.
- **Donate** is `<Button variant="donate">`. The header button is always visible, and `DonateBar` is the phone-only bar under `<main>`. The bar is `sticky`, not `fixed`, so it stops above the footer. It isn't rendered on `/donate` and `/admission`, and hides while the language banner is open, a field has focus, or a form is on screen (any new form on another page must call `useHideDonateBar(ref)`). The heartbeat (`.heart-beat` in `globals.css`) is CSS only and off for reduced motion; the parent link needs the `donate-link` class so it stops on hover and focus.
- **Dark sections** carry the `on-dark` class, which switches the focus ring to gold.

### Width and large screens

- `.container-x` is the only page container, so the header, banner, sections and footer share the same edges. Its content width is `--page` in `globals.css`: 1176px, 1320px at 1536px screens, 1520px at 1920px, 1800px from 2560px. Forms and FAQs add `form-width` (1000px, then 1200px).
- From 1536px the root font size grows with the screen (106% at 1920px, 120% at 2560px, at most 125%), so use rem, not px, for text, spacing and heights. It is `screen` only: the printed form must not change.
- Long text gets `line-width` (about 75 characters, a smaller value for Urdu).
- `sizes` on images are in `vw` for wide screens; update them when a grid changes.
- Forms: one column, two from `md`, three from `2xl`. Inputs are at least 16px (iPhone zoom) and 44px high. Errors are brought into view by `lib/show-field.ts`. Every bar fixed at the bottom hides while a form is on screen.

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
  - if you add or rename a form field, update `schema.sql` as well;
  - a restrictive policy also refuses admissions while they are closed (see Admission settings). An RLS refusal is error `42501`.
- Admission tracking numbers (`BWF-YY-NNNNN`) are generated client-side by `submitOnce` in `lib/admission.ts`.
- Existing databases are upgraded with `supabase/admission-update.sql`, then `supabase/admission-settings.sql`, then `supabase/highlights.sql`, then `supabase/admission-fields.sql`; `schema.sql` and `admin.sql` already include all of them for new ones. Keep them in step.
- `.github/workflows/keep-alive.yml` pings `rest/v1/content_published` every 3 days so the free Supabase project doesn't pause (`messages` returns 401 to anon). Renaming that table breaks the workflow.

### Admission form and uploaded documents

- `lib/admission.ts` holds the fixed values (father status, document kinds, bucket name); the storage policy repeats the document kinds. Classes, test centres and the fee come from Admission settings.
- Order in `AdmissionForm`: validate, ask the database whether admissions are still open, upload files (`lib/upload.ts`, straight to Storage with XHR for progress), then insert the row with the file paths. Success is shown only after the row is saved. Uploaded files are not sent again on retry, and the unique `submission_id` stops a lost reply from creating a second row.
- `current_class` and `notes` belong to the old form: no longer sent, still shown in the admin panel. `guardian_phone` is the contact number.
- Guardian's name, relationship and CNIC are all required when the father is not alive or any one of them is filled in. Otherwise the father is saved as guardian: his name, relation `Father` and his CNIC. The father's CNIC is optional only when he is not alive.
- CNIC and B-Form numbers go through `plainDigits` (Urdu digits, any dash) and are saved as `12345-1234567-1` (`cnicText`).
- Labels have no `*`; the form adds it to required fields.
- **`admission-documents` is a private bucket with children's documents.** Never make it public and never use `site-media` for them. Anon may only insert `<random uuid>/<kind>.<ext>`; only owners can read, and restrictive policies keep it closed even if a broad policy is added. The admin panel opens files with `openDocument` (60-second signed URL). Never put names, B-Form or CNIC numbers in paths, URLs or logs, and never send paths to the browser or the CSV.
- `supabase/test-documents.mjs` checks these rules against the real project.
- The blank paper form is `public/forms/admission-form.pdf` (the client's file: don't edit or regenerate it). The site no longer links to it.

### Printed admission form

- `components/AdmissionPrint.tsx` is the filled A4 form, in the order of the PDF, used by the success screen (`PrintCard`) and the admin detail page (`components/admin/PrintButton.tsx`). Both build their data with `toPrintData` (`lib/admission-print.ts`): add new fields there. An empty answer, also in old applications, prints "—". Only lines for handwriting (signatures, stamp, dates to sign, office use, Reg No) are blank: `<Line blank>`.
- It is built from data in memory (the photo is a blob URL). Never put this data in a URL, storage or a log. The admin reprint leaves out the fee and test date, because they aren't saved with the application and may have changed.
- `PrintSheet` is a portal in `<body>`. It sets `data-print-form` on `<html>`, and the print CSS at the end of `globals.css` then hides everything else. It uses its own `ps-*` classes, not Tailwind, because the admin panel prints Urdu from an English page. Don't make it `display: none` on screen: the Urdu font would not load in time.
- Labels are in `forms.admissionPrint`. The affidavit is a legal text in `lib/content/shared.ts`, printed in English in both languages until the client approves an Urdu version.

### Admission settings (open / closed)

- One row in `admission_settings`, edited at `/admin/admission-settings` (owner only, saved live with no draft). Nobody has direct table access: `admission_state()` is the public read and `admission_settings_save()` the owner-only write, with a `revision` check. A trigger writes old and new values to the audit log.
- **The database decides, using its own clock.** `admission_open()`: the switch is on, or `opens_at` has passed, and `closes_at` has not. Saving never accepts a past date, so an old opening date can't reopen closed admissions. Restrictive policies on `admissions` and on uploads to `admission-documents` enforce it for anon. Donations and messages are not affected.
- **Caching:** `getAdmissionState()` (`lib/admission-state.ts`, tag `admission-settings`) is cached for 5 minutes. Saving calls `updateTag`, so manual changes show at once. A scheduled change doesn't clear any cache, so `AdmissionLive` also asks the database when the page opens, every minute, and when the tab becomes visible. Don't rely on the cached page alone.
- If Supabase can't be reached, or the SQL hasn't been run, pages use `defaultState` in `lib/admission-settings.ts` (open). The database still refuses while closed.
- Once someone starts filling in the form it is never removed from the page (`WhenOpen`): sending is turned off and their answers stay.
- Classes and centres are `{ value, en, ur, on }`. `value` is stored in applications, so it can't be renamed or removed, only turned off. The insert policy accepts only values that are on.
- Format dates with `dayText` / `momentText` (Pakistan time, no `Intl`, so server and browser always match).
- `supabase/test-admission-settings.mjs` checks the locks against the real project without saving any rows.

### Highlights ticker

- News-style strip at the bottom of the home page or all public pages. Content is the `highlights` section (`ticker` in `en.ts`/`ur.ts`), edited by owners and editors at `/admin/highlights` with the normal draft, publish and version flow. `components/Ticker.tsx` is used by the site (`Ticker`, in the layout) and by the admin preview (`LiveTicker`). Rules shared by both (dates, links, speeds, limits) are in `lib/ticker.ts`.
- **Dates are decided in the browser** with the visitor's clock, because pages are cached. The strip isn't in the server HTML, and a future caption is readable in the page's code.
- The admission caption uses `admission_state()` and is shown only after the database confirms admissions are open. `started_at` is set only when admissions opened on a scheduled date.
- Movement is one CSS `translateX` animation over exactly one list width, with enough `aria-hidden` copies to fill the strip. Duration = width / pixels per second. `.ticker` needs `contain: inline-size`: without it, the copies can widen a grid parent, which adds more copies, without end.
- `.ticker-bar` is `sticky` like `.donate-bar`, sits above it on phones, and hides under the same rules (language banner, focused field, form on screen). If you change the Donate bar's height, change the `.ticker-bar` offset too.

### Admin panel (`/admin`)

- `app/admin/` has its own root layout (English, noindex). Pages behind login are in `app/admin/(panel)/`; UI is in `components/admin/`, server code in `lib/admin/`. Labels are plain English with Urdu help through `UrduHelp`. Admin strings are inline, not in the content files.
- **Every page and every server action calls `requireAdmin()` or `requireAdmin("owner")` first** (content sections use `guardSection`). `proxy.ts` is only a first filter; RLS is the real protection. Editors manage content; owners also manage admissions, admission settings, donations, messages, payment details, users and the activity log.
- `adminClient()` (`lib/admin/session.ts`) uses the logged-in user's httpOnly cookie. Never use the `service_role` key. The public client in `lib/supabase.ts` keeps no session, so public forms stay `anon` while an admin is logged in.
- **Children's data:** never cache it, log it, or put it in a URL or page title. Searches go through RPCs (POST); admissions use `search_admission_forms` (`search_admissions` is the older version, kept for compatibility). CSV cells go through `csvCell` (formula injection).
- **Publishing:** drafts are in `content_drafts` (with a `revision` for conflicts). The `publish_section` RPC writes a version and the live row, then `updateTag("content")` refreshes both languages. Payment also needs a password entered in the last 5 minutes, which the database checks. Restoring a version only creates a draft.
- **Preview** uses Draft Mode, but drafts are shown only when the admin session is also valid (`lib/admin/drafts.ts`).
- `supabase/admin.sql` holds the admin tables, RLS, RPCs, audit triggers and storage policies. Run it manually after `schema.sql`; keep it additive and safe to run again.
- Next.js keeps earlier pages mounted but hidden, so use `useId()` for form field ids in admin components.

## Conventions

- Code comments and the README are written in Roman Urdu for the maintainer. Public UI strings live in the content files (Urdu script in `ur.ts`, English in `en.ts`). Match the surrounding style.
- Use the `@/*` import alias, which maps to the repo root.
