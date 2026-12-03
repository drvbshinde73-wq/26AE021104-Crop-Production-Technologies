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
  "u1-01": "pdf/ppt/u1-01.pdf",
  "u1-02": "pdf/ppt/u1-02.pdf",
  "u1-03": "pdf/ppt/u1-03.pdf",
  "u1-04": "pdf/ppt/u1-04.pdf",
  "u1-05": "pdf/ppt/u1-05.pdf",
  "u1-06": "pdf/ppt/u1-06.pdf",
  "u1-07": "pdf/ppt/u1-07.pdf",
  "u1-08": "pdf/ppt/u1-08.pdf",
  "u1-09": "pdf/ppt/u1-09.pdf",
  "u1-10": "pdf/ppt/u1-10.pdf",
  "u2-11": "pdf/ppt/u2-11.pdf",
  "u2-12": "pdf/ppt/u2-12.pdf",
  "u2-14": "pdf/ppt/u2-14.pdf",
  "u2-15": "pdf/ppt/u2-15.pdf",
  "u2-16": "pdf/ppt/u2-16.pdf",
  "u2-17": "pdf/ppt/u2-17.pdf",
  "u3-19": "pdf/ppt/u3-19.pdf"
};

/* Unit-wise PDFs (unit notes + unit long-answer questions). Set a unit to true after it is fully taught. */
window.CPT_UNIT_PDF = { 1: true, 2: true, 3: false };

/* Feedback comments hidden from the Beyond page. Add either the comment id ("c12")
   or {name:"…", text:"…"} (text optional = hide every comment by that name). */
window.CPT_HIDE_COMMENTS = [
  { name: "ABC", text: "Very good" }
];
