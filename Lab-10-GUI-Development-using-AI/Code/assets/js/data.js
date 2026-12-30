/* ==========================================================================
   Portal data. Everything the pages show comes from here, so a number only
   has to be right in one place. Values are the 26 Oct 2026 portal snapshot
   unless marked "sample".
   ========================================================================== */

const STUDENT = {
  name: "Muhammad Ahmed",
  short: "Ahmed",
  initials: "MA",
  reg: "23FA-052-SE",
  email: "global77200@gmail.com",
  phone: "",
  program: "BS Software Engineering",
  structure: "4-year",
  batch: "23FA",
  section: "A",
  enrollment: "UITU-23FA-UGRAD-00366",
};

/* Demo sign-in only. There is no server: never put a real password here. */
const DEMO_PASSWORD = "student123";

const TERM = {
  name: "Fall 2026",
  start: "2026-08-30",      // Sunday of week 1 (25 Oct falls in week 9)
  weeks: 18,                // teaching + exam weeks; adjust if the calendar changes
  snapshot: "2026-10-26",   // the day the data was taken
  registrationCloses: "2026-11-05",
  evaluationsClose: "2026-11-30",
  minCredits: 21,
  maxCredits: 24,
  semester: 7,
};

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/* att = [conducted, attended]; day 0 = Sunday */
const COURSES = [
  { code: "CSC-320", name: "Information Systems Audit", type: "Theory", faculty: "Jawad Ahmed Bhutta", credits: 3, att: [18, 18], tone: "",
    meet: [{ day: 2, start: "10:30", end: "13:25", room: "R-201" }] },
  { code: "CSE-304", name: "Software Project Management", type: "Theory", faculty: "Mujeeb Ur Rehman", credits: 3, att: [18, 18], tone: "teal",
    meet: [{ day: 1, start: "08:30", end: "11:25", room: "R-303" }] },
  { code: "CSE-301", name: "Software Construction & Development", type: "Theory", faculty: "Usman Waheed", credits: 3, att: [12, 12], tone: "red", needs: "CSE-301 (P)",
    meet: [{ day: 3, start: "15:30", end: "17:25", room: "Computing Lab-Library" }, { day: 4, start: "15:30", end: "17:25", room: "Computing Lab-Library" }] },
  { code: "CSE-301 (P)", name: "Software Construction & Development (P)", type: "Lab", faculty: "Talha Ahmed", credits: 1, att: [5, 5], tone: "red", needs: "CSE-301",
    meet: [{ day: 1, start: "14:30", end: "17:25", room: "Comm. System Lab" }] },
  { code: "MSC-301", name: "Technopreneurship", type: "Theory", faculty: "Kashif Mehmood", credits: 3, att: [15, 15], tone: "green",
    meet: [{ day: 2, start: "14:30", end: "17:25", room: "Lecture Hall-B" }] },
  { code: "ASC-201", name: "Probability & Statistics", type: "Theory", faculty: "Samra Hassan", credits: 3, att: [18, 15], tone: "violet",
    meet: [{ day: 3, start: "12:30", end: "14:25", room: "R-303" }, { day: 4, start: "10:30", end: "11:25", room: "R-203" }] },
  { code: "MSC-203", name: "Principles of Management", type: "Theory", faculty: "Syed Hafeez-ur-Rahman", credits: 3, att: [18, 15], tone: "amber",
    meet: [{ day: 6, start: "12:30", end: "15:25", room: "R-202 / R-301" }] },
  { code: "CSE-496", name: "Capstone Project - I", type: "Project", faculty: "", credits: 3, att: [0, 0], tone: "amber",
    meet: [{ day: 0, start: "16:30", end: "17:25", room: "Auditorium" }] },
];

/* SAMPLE offerings, invented so add / drop can be tried. Replace with the real list. */
const OFFERINGS = [
  { code: "ELE-401", name: "Web Engineering", type: "Theory", faculty: "", credits: 3, att: [0, 0], tone: "", sample: true,
    meet: [{ day: 5, start: "08:30", end: "11:25", room: "R-301" }] },
  { code: "ELE-402", name: "Software Quality Engineering", type: "Theory", faculty: "", credits: 3, att: [0, 0], tone: "teal", sample: true,
    meet: [{ day: 1, start: "11:30", end: "14:25", room: "R-201" }] },
  { code: "ELE-403", name: "Human-Computer Interaction", type: "Theory", faculty: "", credits: 3, att: [0, 0], tone: "violet", sample: true,
    meet: [{ day: 2, start: "14:30", end: "17:25", room: "R-202" }] },
  { code: "ELE-404", name: "Cloud Computing (P)", type: "Lab", faculty: "", credits: 1, att: [0, 0], tone: "green", sample: true,
    meet: [{ day: 5, start: "11:30", end: "14:25", room: "Comm. System Lab" }] },
];

const EVALUATIONS = ["CSE-496", "CSE-301", "MSC-203", "MSC-301"];

const EVAL_QUESTIONS = [
  "Explains concepts clearly",
  "Comes prepared and on time",
  "Grades fairly and gives useful feedback",
  "Is available for questions",
  "Overall, I would recommend this teacher",
];

const SEMESTERS = [
  { name: "Fall 2023", short: "F23", courses: 7, gpa: 2.34, cgpa: 2.34, label: "Semester 1" },
  { name: "Spring 2024", short: "S24", courses: 7, gpa: 1.89, cgpa: 2.30, label: "Semester 2" },
  { name: "Summer 2024", short: "Su24", courses: 1, gpa: 2.00, cgpa: 2.27 },
  { name: "Fall 2024", short: "F24", courses: 3, gpa: 0.98, cgpa: 2.29 },
  { name: "Spring 2025", short: "S25", courses: 7, gpa: 2.19, cgpa: 2.27 },
  { name: "Summer 2025", short: "Su25", courses: 1, gpa: 3.67, cgpa: 2.34 },
  { name: "Fall 2025", short: "F25", courses: 7, gpa: 2.71, cgpa: 2.42 },
  { name: "Spring 2026", short: "S26", courses: 7, gpa: 2.33, cgpa: 2.40 },
];

const DEGREE = { earned: 86, total: 107, passed: 39 };

const GRADES = [["A", 4], ["A-", 3.67], ["B+", 3.33], ["B", 3], ["B-", 2.67], ["C+", 2.33], ["C", 2], ["C-", 1.67], ["D+", 1.33], ["D", 1], ["F", 0]];

/* The snapshot only exposed the first 8 of 49 ledger rows and 4 of 13 receipts. */
const FINANCE = { balance: 0, charged: 1380174, paid: 1380174, ledgerTotal: 49, receiptTotal: 13 };

const LEDGER = [
  { nature: "Tuition Fee", session: "Fall 2023", date: "2023-08-08", paid: 0, charge: 177170, balance: -177170 },
  { nature: "Tuition Fee", session: "Fall 2023", date: "2023-10-01", paid: 134670, charge: 0, balance: -42500 },
  { nature: "Semester Charges", session: "Fall 2023", date: "2023-10-01", paid: 2000, charge: 0, balance: -40500 },
  { nature: "Security Deposit", session: "Fall 2023", date: "2023-10-01", paid: 10000, charge: 0, balance: -30500 },
  { nature: "Examination Fee", session: "Fall 2023", date: "2023-10-01", paid: 5000, charge: 0, balance: -25500 },
  { nature: "Enrollment Fee", session: "Fall 2023", date: "2023-10-01", paid: 2000, charge: 0, balance: -23500 },
  { nature: "Documents Verification Fee", session: "Fall 2023", date: "2023-10-01", paid: 2500, charge: 0, balance: -21000 },
  { nature: "Admission Fee", session: "Fall 2023", date: "2023-10-01", paid: 20000, charge: 0, balance: -1000 },
];

const RECEIPTS = [
  { no: "0000090529", date: "2023-08-08", amount: 177170 },
  { no: "0000100793", date: "2024-03-07", amount: 161626 },
  { no: "0000104374", date: "2024-07-18", amount: 42618 },
  { no: "0000110219", date: "2024-09-27", amount: 116680 },
];

const NOTICE = {
  title: "Fall 2026 course registration",
  from: "Registrar Office",
  date: "2026-10-05",
  paragraphs: [
    "All students are advised to review the courses appearing on their portal for Fall 2026 and confirm they match the approved curriculum and semester requirements, with particular care for elective and major courses.",
    "Students from a Pre-Medical background should verify Foundation Mathematics-I and II are correctly reflected.",
    "Report any discrepancy or missing course to the Registrar Office immediately, and before registration closes on 5 November.",
  ],
};

/* Request types. `fields` drive the form, the detail page and validation. */
const courseOptions = () => registered().map((c) => `${c.name} (${c.code})`);
const REQUEST_TYPES = {
  withdrawal: { title: "Course withdrawal", desc: "Drop a course before the deadline", office: "Registrar Office",
    fields: [{ name: "course", label: "Course", type: "select", options: courseOptions }] },
  transcript: { title: "Transcript request", desc: "Official or attested copy", office: "Registrar Office",
    fields: [{ name: "copy", label: "Copy type", type: "select", options: () => ["Official", "Attested"] }, { name: "copies", label: "Number of copies", type: "number", value: 1, min: 1, max: 10 }] },
  verification: { title: "Document verification", desc: "Letters for internship or visa", office: "Registrar Office",
    fields: [{ name: "purpose", label: "Purpose", type: "select", options: () => ["Internship", "Visa", "Employment", "Other"] }, { name: "addressee", label: "Addressed to", type: "text", placeholder: "Company or embassy" }] },
  fee: { title: "Fee adjustment", desc: "Correction of a charged entry", office: "Accounts Office",
    fields: [{ name: "entry", label: "Ledger entry", type: "select", options: () => LEDGER.map((l) => `${l.nature}, ${fmtDate(l.date)}, ${money(l.charge || l.paid)}`) }] },
  leave: { title: "Leave application", desc: "Medical or personal leave", office: "Registrar Office",
    fields: [{ name: "kind", label: "Type of leave", type: "select", options: () => ["Medical", "Personal"] }, { name: "from", label: "From", type: "date" }, { name: "to", label: "To", type: "date" }] },
  correction: { title: "Registration correction", desc: "Wrong or missing course", office: "Registrar Office",
    fields: [{ name: "problem", label: "Problem", type: "select", options: () => ["Missing course", "Wrong course", "Schedule clash", "Faculty not assigned"] }, { name: "course", label: "Course", type: "select", options: () => [...courseOptions(), "Not listed"] }] },
};

const PREFS = [
  ["results", "Result published for a course"],
  ["seating", "Exam seating plan published"],
  ["fees", "Fee due in 7 days"],
  ["attendance", "Weekly attendance summary"],
  ["announcements", "New announcement from the Registrar"],
];
