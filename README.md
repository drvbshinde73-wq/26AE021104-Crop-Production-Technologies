# 26AE021104 · Crop Production Technologies

This repository holds the course website. All course content – course details, syllabus, notes for Units I–III and beyond-the-syllabus topics – is on the website only:

**https://drvbshinde73-wq.github.io/26AE021104-Crop-Production-Technologies/**

Visitor counter, star-rated comments (with approval) and the video/post slider on the Beyond page need a one-time setup: see [apps-script/SETUP.md](apps-script/SETUP.md).

## PDFs

Every PDF has the **DrVBShinde** watermark burned into the page picture and is locked against editing. After adding or changing a lesson, assignment, Beyond topic or lecture PPT:

1. Notes: serve the repo (`python3 -m http.server 8765`) and run `node tools/make_notes_pdfs.js OUTDIR lesson:bx-16 allBeyond` (or other ids). Lecture PPT: `python3 tools/make_ppt_pdf.py …`. These copies have no watermark: do not upload them.
2. `python3 tools/burn_pdfs.py CLEAN.pdf pdf/notes/NAME.pdf` (or `pdf/ppt/NAME.pdf`).
3. List the file in `pdf/notes/files.js` (name and size) or `config.js`, and raise the `?v=` numbers in `index.html` and `V` in `pdf.js`.
