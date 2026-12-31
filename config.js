/* Paste your Google Apps Script web-app URL between the quotes (see apps-script/SETUP.md).
   Example: window.CPT_API = "https://script.google.com/macros/s/AKfycb.../exec"; */
window.CPT_API = "";

/* Facebook group posts or YouTube videos that should always appear in the slider,
   even before the backend is connected. You can also add them from the #admin page.
   Each item: {type:"youtube"|"facebook", url:"https://…", title:"…", image:"optional picture link"} */
window.CPT_MEDIA = [];

/* KrushiSamarpan YouTube videos shown in the sliding row (thumbnails + titles load automatically).
   Add more video IDs (the 11 letters after youtu.be/) to show more. Deleted/private videos hide themselves. */
window.CPT_YT = ["xpyJAGTmaI4", "NQizVcZ97bg", "EXR3BCs3qSw", "AsHTyWsuobY", "nFZytEDCdmQ", "OcAIEfPUyjs",
  "OyfEth4Ibeo", "nGlZICPoNgw", "q_-6vvJKIIM", "JDM9G99L5nY", "QR4w-JULo9c", "P4S2XZXClQw"];

/* Lecture PPTs (as PDF) offered for download on the lecture page and the PDFs page.
   Put the file in pdf/ppt/ and add a line here:  "lecture id": "pdf/ppt/file.pdf"  */
window.CPT_PPT = {
  "u1-01": "pdf/ppt/u1_01_Soil_Composition_Rocks_Minerals.pdf",
  "u1-02": "pdf/ppt/u1_02_Weathering_Soil_forming_Processes.pdf",
  "u1-03": "pdf/ppt/u1_03_Soil_Profile_Horizons.pdf",
  "u1-04": "pdf/ppt/u1_04_Soil_Classification_Soil_Taxonomy_Soils_Maharashtra.pdf",
  "u1-05": "pdf/ppt/u1_05_Physical_Properties_Soil.pdf",
  "u1-06": "pdf/ppt/u1_06_Chemical_Properties_Soil.pdf",
  "u1-07": "pdf/ppt/u1_07_Soil_Colloids_Nature_Properties.pdf",
  "u1-08": "pdf/ppt/u1_08_Soil_Colloids_Types_Origin_Charge.pdf",
  "u1-09": "pdf/ppt/u1_09_Soil_Reaction_Essential_Nutrients_Soil_Organic_Matter.pdf",
  "u1-10": "pdf/ppt/u1_10_Problematic_Soils.pdf",
  "u2-11": "pdf/ppt/u2_11_Agronomy_History_Definition_Scope_Importance.pdf",
  "u2-12": "pdf/ppt/u2_12_Classification_Field_Crops.pdf",
  "u2-14": "pdf/ppt/u2_14_Sowing_Methods_Seed_Rate_Seed_Treatment.pdf",
  "u2-15": "pdf/ppt/u2_15_Weather_Crop_Growth.pdf",
  "u2-16": "pdf/ppt/u2_16_Cropping_Systems_Crop_Rotation.pdf",
  "u2-17": "pdf/ppt/u2_17_18_Production_Practices_Field_Crops.pdf",
  "u2-18": "pdf/ppt/u2_17_18_Production_Practices_Field_Crops.pdf",
  "u3-19": "pdf/ppt/u3_19_Horticulture_Definition_Importance_Scope.pdf",
  "u3-20": "pdf/ppt/u3_20_Horticulture_Branches_Classification.pdf",
  "u3-21": "pdf/ppt/u3_21_Site_Selection_Planning_Orchards.pdf",
  "u3-22": "pdf/ppt/u3_22_Orchard_Layout_Planting_Methods.pdf",
  "u3-23": "pdf/ppt/u3_23_Plant_Growth_Regulators.pdf",
  "u3-24": "pdf/ppt/u3_24_Special_Horticultural_Practices.pdf",
  "u3-25": "pdf/ppt/u3_25_Training_and_Pruning.pdf",
  "u3-26": "pdf/ppt/u3_26_Irrigation_and_Mulching.pdf",
  "u3-27": "pdf/ppt/u3_27_Harvesting_and_Post_Harvest_Practices.pdf",
  "u3-28": "pdf/ppt/u3_28_30_Production_Practices_Horticultural_Crops.pdf",
  "u3-29": "pdf/ppt/u3_28_30_Production_Practices_Horticultural_Crops.pdf",
  "u3-30": "pdf/ppt/u3_28_30_Production_Practices_Horticultural_Crops.pdf"
};

/* Unit-wise PDFs (unit notes + unit long-answer questions). Set a unit to true after it is fully taught. */
window.CPT_UNIT_PDF = { 1: true, 2: true, 3: true };

/* Feedback comments hidden from the Beyond page. Add either the comment id ("c12")
   or {name:"…", text:"…"} (text optional = hide every comment by that name; name optional = hide every comment with that text). */
window.CPT_HIDE_COMMENTS = [
  { name: "ABC", text: "Very good" },
  { name: "tgrdgr" },
  { text: "tgrdgr" }
];

/* ISA online exam (#isa). See isa.js.
   show   : true = "ISA" tab in the menu. While false, students can still open the exam only with the direct link (…/#isa).
   open   : false = nobody can start (use after the exam).
   from/to: optional time window, e.g. "2026-12-17T10:00:00+05:30" (leave "" for no limit).
   minutes: time per student, counted from the moment that student presses Start.
   review : true = the ISA-II tab shows all questions with answers and reasons (the exam is closed; no marks are shown).
   otp    : Google Apps Script web-app URL that emails a 6-digit code to the email the student types ("" = no email code).
   Teacher test: …/#isa/test (or #isa/test/2 for a 2-minute test). Results: …/#isa/results (teacher password). */
// ISA-II (16 Dec 2026) is over: paper isa1, answers page isa/isa2-key.json. Re-test below for Roll No 13 and 28 only.
//   allow : only these Roll Nos can start.   ex/file : separate store keys and paper for the re-test.   label : line shown on the exam page.
window.CPT_ISA = { show: true, review: true, keyv: 2, open: false, from: "2026-12-17T13:35:00+05:30", to: "", minutes: 30, showScore: true, otp: "",
  ex: "isa2", file: "isa/isa2.json?v=1", allow: [13, 28], label: "Re-test: 17 Dec 2026, from 1:35 pm – only for Roll No 13 and 28" };

/* Next exam, shown on the home page with the days left. date: "YYYY-MM-DD" ("" = nothing is shown). */
window.CPT_EXAM = { name: "End-semester examination (ESE)", date: "" };

/* Timed mock ESE (Exam Prep): marks taken from Units I, II and III (total 50, as in the syllabus weightage 30:30:40) and the time in minutes. */
window.CPT_MOCK = { marks: [15, 15, 20], minutes: 120 };

/* WhatsApp number (with 91) that receives doubts and mistakes from the button on every lecture. */
window.CPT_WA = "917071777767";

/* Marathi audio in the teacher's own voice: put the recording in the folder audio/ and add a line here, e.g. "u1-01": "audio/u1-01.mp3".
   Without a recording, the page shows the Marathi summary as text, and a phone or computer that has a Marathi voice can read it aloud. */
window.CPT_AUDIO = {};

/* Notice strip on top of the home page. Newest first. until = last day it is shown ("" = always). link is optional.
   Example: { text: "Assignment 5: submit by 10 January", link: "#as-05", until: "2027-01-10" } */
window.CPT_NOTICES = [
  { text: "New: timed mock ESE, one-page revision sheet for each unit, and your weak topics", link: "#practice/mock", until: "2027-01-31" },
  { text: "All Unit III lectures (19–30) are available: notes, PPT and PDF", link: "#unit-3", until: "2027-01-31" },
  { text: "New: 30 self-test questions for every lecture, 100 for each unit, and Marathi and Hindi meanings", link: "#practice", until: "2027-01-31" }
];
