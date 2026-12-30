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

- Every page lives under `app/[lang]/`. `app/[lang]/layout.tsx` is the root layout: it renders `<html lang dir>` from the param, exports `generateStaticParams` (required with `cacheComponents`), and calls `notFound()` for anything other than `en` / `ur`. All 8 pages are prerendered for both languages.
- `proxy.ts` (this Next.js version's name for middleware) redirects paths without a language prefix: `/` → `/en`, `/donate` → `/en/donate`, or to `/ur/...` if the `lang` cookie says so. It never redirects based on `Accept-Language`.
- `lib/i18n.ts` holds `languages`, `Lang`, `isLang`, `dirOf`, `localize(lang, path)` (build every internal link with it), `switchLangPath` and `alternatesFor` (used in each page's `generateMetadata` for canonical + hreflang). `lib/lang-cookie.ts` is client-only cookie code for `LanguageSwitcher` (header pill, full page load so `lang`/`dir` change) and `LanguageBanner` (first-visit prompt on English pages; it never auto-redirects).

### Content

- **All site copy lives in `lib/content/en.ts` and `lib/content/ur.ts`**, which have the same shape (`en` is typed as `Content = typeof ur`, so a missing key is a type error). Numbers that are the same in both (phones, email, bank, wallets) are in `lib/content/shared.ts`. Pages call `const { lang, t } = await loadContent(params)` from `@/lib/content`; client components get the strings they need as props (`text`, `labels`, …). Nothing may hardcode visible text, including form labels (`t.forms`). The README tells the non-technical maintainer to edit only these files, so keep it that way. `en.ts` is an AI translation awaiting client review.
- Each page's headings, intro lines and image paths are in a per-page object at the bottom of each file (`homePage`, …, `contactPage`) with `title` / `highlight` / `badge` / `metaTitle`. An empty `badge` or `sub` (used in `en.ts` where it would repeat the title) is not rendered.
- **`value` fields are stored in the database**: `donationTypes[].value`, `forms.admission.fatherStatusOptions[].value`, `forms.donation.methods[].value`, `forms.contact.kinds[].value`. They are identical in both files; only `label` is translated. Don't change them.
- **Images** are static files in `public/images/`, referenced by path strings (`"/images/x.jpg"`) from both content files, and rendered with `next/image`. In this Next.js version the `priority` prop is deprecated: use `preload` (LCP images) or `loading="eager"`.

### UI

- **Shared presentational pieces** are in `components/ui.tsx`: `Icon` (a name → SVG-path map; `objectives[].icon` and `pillars[].icon` in content refer to these names), `Arrow`, `Ltr`, `ArabicText`, `Badge`, `SectionTitle` and `Highlight`, `PageHero`, `Button`, `GivingCard`, `HadithBlock`, `QuoteCards`, `Photo`, `CheckList`. It imports only `type Content`, never content values, because client components import it. Every inner page starts with `<PageHero>`, which shows a photo banner with a breadcrumb.
- **Theme colors and fonts** are defined in the `@theme` block of `app/globals.css`:
  - colours: `brand-*` (teal scale; `brand-900` is the deep teal used for dark sections and the footer), `crimson-600/700` (reserved for donate and primary CTAs), `gold-300` (highlighted words on dark backgrounds), `mint` (page background), `ink`, `muted`;
  - `rounded-btn` sets the 10px radius used on buttons.
  - Tailwind v4 is wired through the `@tailwindcss/turbopack` loader in `next.config.ts`. There is no `postcss.config` and no `tailwind.config`.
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

- `AdmissionForm`, `DonationForm` and `ContactForm` are client components. Each calls `saveForm(table, data)` from `lib/supabase.ts`, which inserts straight from the browser using the public anon key. There are no API routes or server actions.
- **Demo mode:** if `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` are missing (copy `.env.example` to `.env.local`), `supabase` is `null`. `saveForm` then fakes success with `{ ok: true, demo: true }`, and the forms show a demo notice.
- **Schema and RLS:** these are defined in `supabase/schema.sql`, which is run manually in the Supabase SQL editor. The tables are `admissions`, `donations` and `messages`. The `anon` role may **only insert**, with checks `status = 'Pending'` (admissions) and `verified = false` (donations). So:
  - never chain `.select()` after an insert, because anon has no read access;
  - don't send `status` or `verified` values other than the defaults;
  - if you add or rename a form field, update `schema.sql` as well.
- Admission tracking numbers (`BWF-YY-NNNNN`) are generated client-side in `AdmissionForm`.
- `.github/workflows/keep-alive.yml` pings `rest/v1/messages` every 3 days so the free Supabase project doesn't pause. Renaming that table breaks the workflow.

## Conventions

- Code comments and the README are written in Roman Urdu for the maintainer. UI strings live in the content files (Urdu script in `ur.ts`, English in `en.ts`). Match the surrounding style.
- Use the `@/*` import alias, which maps to the repo root.
