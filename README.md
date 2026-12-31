# 26AE021104 · Crop Production Technologies

This repository holds the course website. All course content – course details, syllabus, notes for Units I–III and beyond-the-syllabus topics – is on the website only:

**https://drvbshinde73-wq.github.io/26AE021104-Crop-Production-Technologies/**

Visitor counter, star-rated comments (with approval) and the video/post slider on the Beyond page need a one-time setup: see [apps-script/SETUP.md](apps-script/SETUP.md).

## PDFs

Every PDF has the **DrVBShinde** watermark burned into the page picture and is locked against editing. After adding or changing a lesson, assignment, Beyond topic or lecture PPT:

1. Notes: serve the repo (`python3 -m http.server 8765`) and run `node tools/make_notes_pdfs.js OUTDIR lesson:bx-16 allBeyond` (or other ids). Lecture PPT: `python3 tools/make_ppt_pdf.py …`. These copies have no watermark: do not upload them.
2. `python3 tools/burn_pdfs.py CLEAN.pdf pdf/notes/NAME.pdf` (or `pdf/ppt/NAME.pdf`).
3. List the file in `pdf/notes/files.js` (name and size) or `config.js`, and raise the `?v=` numbers in `index.html` and `V` in `pdf.js`.

## Study tools

- `study.json`: 5 revision points and 30 or more self-test questions per lecture (the first option is the correct one; the page mixes them) and the Marathi and Hindi word list. `study.js` shows them.
- `guide.json`: for every lecture the date of the last update (`d`: change it whenever the lecture is edited), syllabus books (`b`: T0–T5 text books, R0–R7 reference books, in the order of the Syllabus page), web sources (`w`) and the Marathi summary (`mr`).
- `config.js`: `CPT_EXAM` (exam date on the home page), `CPT_MOCK` (mock ESE marks and time), `CPT_WA` (WhatsApp number for doubts), `CPT_AUDIO` (teacher's Marathi recordings).
- `tools/make_revision.py`: one-page revision sheet of each unit (`read/unit-1.html` and PDF).
- `widgets.js` / `unit3-sims.js`: the "Play with it" activities. `CPT_NOTICES` in `config.js`: the notice strip on the home page.
- `read/` and `sitemap.xml`: one-page revision sheets, which Google can also read. `sw.js`: offline reading (PDFs and the exam are never saved).

## Online exams

Everything in this repository is public. **Never upload an answer key or a question paper with answers before the exam is closed.** Add the key file only when `review` is switched on.
