# Baqiyatullah Welfare Foundation: Website

Next.js + Tailwind website. Forms ka data Supabase (free) mein save hota hai.
Hosting Vercel (free) par. Sirf domain ke paise lagte hain.

---

## 1) Apne computer par chalana

1. Node.js install karein (version 20 ya naya): https://nodejs.org
2. Is folder mein terminal kholein aur chalayein:
   ```
   npm install
   npm run dev
   ```
3. Browser mein kholein: http://localhost:3000

Supabase ki keys ke baghair bhi site chalti hai ("demo mode"): forms submit hote
dikhte hain magar data save nahi hota.

## 2) Text, number ya tasveer badalna

**Asaan tareeqa: admin panel (`/admin`).** Client yahin se text, tasveerein, number,
rang aur SEO badalta hai, code ko haath nahi lagana parta. Client ke liye guide:
`ADMIN-GUIDE.md`. Panel ka setup: hissa 8.

Neeche wali files **asal (default) text** hain. Website inhein tab dikhati hai jab
Supabase band ho, ya wo hissa admin panel se kabhi publish na hua ho.

> **Dhyan dein:** jo hissa admin panel se publish ho chuka hai, uska text yahan badalne se
> website par NAHI badlega. Usay `/admin` se badlein.

> **Bank / wallet number badle to `lib/content/shared.ts` mein bhi badlein.** Warna Supabase
> band hone par website purana account number dikha sakti hai.

Website do zabanon mein hai: **English** (pehle khulti hai) aur **Urdu**.
Har safhe ke upar "اردو" / "English" ka button hai.

- **English text:** `lib/content/en.ts`
- **Urdu text:** `lib/content/ur.ts`
- **Phone, email, bank account, Easypaisa / JazzCash:** `lib/content/shared.ts`
  (ye dono zabanon mein ek jaise hain, is liye sirf ek jagah likhe hain)

Text ke liye sirf yahi teen files hain, baqi code ko chhedne ki zaroorat nahi.

- **Ek jumla badalna ho** to `en.ts` aur `ur.ts` dono mein badlein, warna ek zaban
  mein purana text reh jayega. Dono files ki shakal (naam aur tarteeb) bilkul ek jaisi hai:
  jo cheez `en.ts` mein jahan hai, `ur.ts` mein bhi wahin milegi.
- **Har safhe ke unwan, chhote jumle aur tasveerein:** dono files ke aakhir mein
  (`homePage`, `aboutPage`, `donatePage` waghera). `highlight` = unwan ka wo lafz jo rangeen dikhta hai.
- **Tasveerein:** `public/images/` (nayi tasveer yahan daalein aur `en.ts` aur
  `ur.ts` dono mein uska naam likhein, jaise `"/images/nayi-tasveer.jpg"`)
- **`value` mat badlein:** forms ke options (jaise atiya ki qisam) mein `value`
  database mein jata hai. Sirf `label` (jo visitor ko dikhta hai) badlein.
- `en.ts` ka angrezi tarjuma AI ne kiya hai: client ek dafa parh kar theek kar le.
- **Rang (colors):** `app/globals.css` mein upar `@theme` wala hissa

| Safha (page) | Pata (URL) | File |
|---|---|---|
| Home | `/en`, `/ur` | `app/[lang]/page.tsx` |
| Hamare baare mein | `/en/about` | `app/[lang]/about/page.tsx` |
| Taleem o Hostel | `/en/hostel` | `app/[lang]/hostel/page.tsx` |
| Sargarmiyan | `/en/activities` | `app/[lang]/activities/page.tsx` |
| Gallery | `/en/gallery` | `app/[lang]/gallery/page.tsx` |
| Dakhla (form) | `/en/admission` | `app/[lang]/admission/page.tsx` + `components/AdmissionForm.tsx` |
| Atiya (form) | `/en/donate` | `app/[lang]/donate/page.tsx` + `components/DonationForm.tsx` |
| Rabta (form) | `/en/contact` | `app/[lang]/contact/page.tsx` + `components/ContactForm.tsx` |

Urdu ke liye `/en` ki jagah `/ur` likhein (jaise `/ur/donate`). Purane link
(jaise `/donate`) khud `/en/donate` par chale jate hain, ya `/ur/donate` par
agar visitor ne pehle Urdu chuni thi.

## 3) GitHub par code daalna

1. https://github.com par account banayein.
2. "New repository" > naam `bwf-website` > **Private** chunein > Create.
3. Is folder mein:
   ```
   git init
   git add .
   git commit -m "BWF website"
   git branch -M main
   git remote add origin https://github.com/AAP-KA-USERNAME/bwf-website.git
   git push -u origin main
   ```
   (Commands mushkil lagein to "GitHub Desktop" app istemal karein.)

## 4) Supabase (database) banana

1. https://supabase.com > "Start your project" > GitHub se sign in.
2. "New project" > naam `bwf` > database password bana kar kahin **save** karein >
   Region: **South Asia (Mumbai)** > Create.
3. Bayen menu mein **SQL Editor** > New query > `supabase/schema.sql` ka sara
   text paste karein > **Run**. Teen tables ban jayengi: `admissions`,
   `donations`, `messages`.
   (Database pehle se bana hua hai to dakhla form ki update ke liye
   `supabase/admission-update.sql`, phir dakhla kholne / band karne ke liye
   `supabase/admission-settings.sql`, us ke baad `supabase/highlights.sql` aur
   `supabase/admission-fields.sql` (form ke naye khane) chalayein,
   nayi website deploy karne se PEHLE.)
4. **Project Settings > API Keys** (ya upar "Connect" button) se do cheezein copy karein:
   - Project URL (jaise `https://abcd.supabase.co`)
   - `anon` / publishable key
5. Apne computer par `.env.example` ki copy bana kar naam `.env.local` rakhein
   aur ye do values usmein paste karein.

**Data kahan dekhein:** admin panel (`/admin`) mein Admissions, Donations aur Messages.

## 5) Vercel par website live karna

1. https://vercel.com > GitHub se sign up (Hobby plan, free).
2. "Add New… > Project" > `bwf-website` repo > **Import**.
3. **Environment Variables** mein do cheezein daalein:
   - `NEXT_PUBLIC_SUPABASE_URL` = Supabase Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = anon / publishable key
4. **Deploy** dabayein. 1-2 minute mein link mil jayega, jaise
   `bwf-website.vercel.app`. Yehi link client ko preview ke liye bhejein.
5. Aage se jab bhi GitHub par code push karenge, Vercel khud nayi website bana dega.

> Note: Vercel ka free Hobby plan "non-commercial" istemal ke liye hai. Agar
> client se paise le kar bana rahe hain to behtar hai ke Vercel account
> **client (BWF) ke naam/email** par banayein, ya Netlify ka free plan
> istemal karein (wahan bhi bilkul yahi steps hain: repo import > env
> variables > deploy).

## 6) Supabase ko "so jane" se bachana (keep-alive)

Free Supabase project 7 din bina activity ke pause ho jata hai. Iska hal
pehle se laga hua hai: `.github/workflows/keep-alive.yml` har 3 din Supabase
ko ping karta hai.

Sirf ek dafa ye karein: GitHub repo > **Settings > Secrets and variables >
Actions > New repository secret**:
- `SUPABASE_URL` = Project URL
- `SUPABASE_ANON_KEY` = anon / publishable key

Phir **Actions** tab > "Supabase keep-alive" > **Run workflow** dabakar check
karein ke hara (✓) nishan aata hai.

Ye tabhi chalta hai jab `supabase/admin.sql` chal chuki ho aur nayi `keep-alive.yml`
**`main` branch** mein ho (GitHub schedule sirf main se chalata hai).

## 7) Domain lagana (baqitullah.org waghera)

1. Namecheap se domain khareedein.
2. Vercel > project > **Settings > Domains** > domain likhein > Add.
3. Vercel jo DNS records bataye (aam taur par ek `A` record `76.76.21.21`
   aur `www` ke liye `CNAME` `cname.vercel-dns.com`), wo Namecheap >
   Domain List > Manage > **Advanced DNS** mein daal dein.
4. 10 minute se kuch ghante mein domain chal jayega, SSL (https) Vercel khud lagata hai.
   (Vercel jo values screen par dikhaye, wahi istemal karein.)

## 8) Admin panel (`/admin`) ka setup

1. Supabase > **SQL Editor** > `supabase/admin.sql` poori paste karein > **Run**.
   (Dobara chalane se nuqsan nahi hota.)
2. **Authentication > Sign In / Providers** > "Allow new users to sign up" = **OFF**.
3. Pehla owner: `admin.sql` ke shuru mein likhe steps 2 aur 3.
4. **Password reset ki email** (iske baghair "Forgot password" kaam nahi karega):
   - **Authentication > URL Configuration**: Site URL = live website ka pata.
     Redirect URLs mein `https://AAP-KA-DOMAIN/admin/new-password` daalein.
   - **Authentication > Emails > Reset password** template ka link ye rakhein:
     `{{ .SiteURL }}/admin/new-password?token_hash={{ .TokenHash }}&type=recovery`
   - Supabase ki apni email service sirf testing ke liye hai. Asal istemal ke liye
     **SMTP Settings** mein apni email service lagayein.
5. Naya admin: Supabase > Authentication > Users > **Add user** ("Auto Confirm User" ON),
   phir `/admin/users` mein us email ko Editor ya Owner banayein.

`service_role` key is website mein kahin nahi chahiye. Usay Vercel ya code mein **na** daalein.
