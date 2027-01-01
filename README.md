# MEDYA: Ayurveda learning and memorisation

Next.js 16, TypeScript, Tailwind 4, Supabase (Postgres, Auth, Storage), optional Gemini transcription.

## Run it on your computer
Needs Node 22.

1. Create a project at supabase.com.
2. Run these in order: `supabase/migrations/0001_schema.sql`, `0002_storage.sql`, `supabase/seed.sql` (demo content), `migrations/0003_syllabus_tracking_tests.sql`, `supabase/syllabus.sql`.
   `syllabus.sql` is large, so use `psql "<your connection string>" -f supabase/syllabus.sql` if the SQL editor refuses it.
   Already set up the first version? Run only the last two.
3. `cp .env.example .env.local` and fill in the values. Set `FACULTY_ACCESS_CODE` to a long random string.
4. `npm install`, then `npm run dev`, and open http://localhost:3000.
5. For quick testing, turn off "Confirm email" under Authentication settings. For real students, turn it on, set the Site URL, and configure your own SMTP.

## Try it
Register a faculty account (needs the access code) and create a class. In a private window register a student, join with the class code, then practise.

## Deploy
Push to GitHub, import into Vercel, add the same environment variables, deploy. Set Supabase's Site URL to the Vercel address.

## Checks
`npm test`, `npm run typecheck`, `npm run build`

## How it behaves
- Mastery rises one step at a time; reaching Mastered needs a successful recall or recitation on a later day.
- A round scoring under 80% comes back in 10 minutes; successful reviews are spaced further apart.
- XP is capped at five scoring rounds per item and exercise each day.
- Days and weeks follow Indian Standard Time.
- Recitation compares recognised words with the text. It does not assess pronunciation. Sanskrit is not on Gemini's supported transcription languages, so it is transcribed as Hindi (`hi-IN`).
- Uploads are limited to 3.5 MB each. Vercel limits request size to about 4.5 MB.

## Before a pilot
- A faculty member must verify every demo verse, reference, meaning, herb property and count, then untick "demo content" and publish.
- Add recordings and herb photographs you have the right to use. None are included.
- Anyone with the faculty code can register as faculty, and any faculty member can edit all content. There is no separate admin role.
- Not included: password reset screen, notifications, offline use.
- Student voice recordings are sent to Google when Gemini is enabled (audio is not stored by the app; transcripts are). Tell students and get consent.

## Syllabus content
- 454 verses in 27 chapters: Ashtanga Hridaya Sutrasthana 1-15 and Charaka Sutrasthana 1-12, following the NCISM AyUG-SA1 recitation list (2021-22 batch onwards) as published on college websites. Confirm it is current for your batch.
- Not matched: Charaka 1.134 and 1.135 (the source numbers that chapter differently). Chapters with no listed verses are empty for faculty to fill.
- Text, word splits and dictionary senses: Digital Corpus of Sanskrit, Oliver Hellwig, CC BY 4.0. Keep the credit. Devanagari is converted from its transliteration.
- Verses have no English translation. Faculty can add translations, verse tricks and examples in Content.
- Chapter tricks and examples were written for Medya and need faculty review.
- To rebuild: `git clone https://github.com/OliverHellwig/sanskrit`, then `python3 -I scripts/build_syllabus.py sanskrit`.

## Daily tracking
Time in app counts while the tab is visible and was used in the last two minutes. Tell students what is recorded: time, answers and recitation transcripts.

## Artwork
`public/art` holds pictures you supplied. Confirm you have the right to publish each one (or replace it with your own) before launch. Keep the same file names. The buddy character is drawn in `components/buddy.tsx`.
