// =====================================================================
//  ADMIN PANEL MEIN KAUN SI CHEEZ BADLI JA SAKTI HAI
//  Har "section" admin ka ek safha hai. Har field ka "path" en.ts / ur.ts
//  mein uski jagah hai, aur "label" wo saada naam jo admin ko dikhta hai.
//
//  en.ts / ur.ts mein nayi cheez daalein to yahan bhi ek line daalein,
//  warna admin usay badal nahi sakega (website phir bhi theek chalegi).
//
//  Database ki "value" aur links (href) yahan jaan boojh kar NAHI hain.
//  Is file mein lambi likhai import na karein: ye browser mein bhi jati hai.
// =====================================================================
import type { IconName } from "@/components/ui";
import { tickerLimits } from "@/lib/ticker";

export type Format = "plain" | "phone" | "whatsapp" | "email" | "url" | "mapUrl" | "digits" | "iban" | "arabic" | "link";

type Base = { path: string; label: string; help?: string };
// text = dono zabanon mein alag. shared = dono mein ek jaisa.
export type TextField = Base & { kind: "text"; long?: boolean; optional?: boolean; auto?: boolean; within?: string; max?: number };
export type SharedField = Base & { kind: "shared"; format: Format; optional?: boolean };
export type ImageField = Base & { kind: "image" };
export type ImagesField = Base & { kind: "images"; min: number; max: number };
export type IconField = Base & { kind: "icon" };
export type ThemeField = Base & { kind: "theme" };
// choice = chand pakki cheezon mein se ek (on / off bhi). moment = tareekh aur waqt (Pakistan), khali ho sakta hai.
export type ChoiceField = Base & { kind: "choice"; options: { value: string; label: string }[] };
export type MomentField = Base & { kind: "moment"; after?: string }; // after = is khane wali tareekh ke baad honi chahiye
export type ItemField = MomentField | TextField | SharedField | ImageField | ImagesField | IconField;
export type ListField = Base & {
  kind: "list";
  item: string; // ek cheez ka naam: "Add question"
  fields: ItemField[]; // path "" = fehrist mein sirf ek jumla / number hai (object nahi)
  min: number;
  max: number;
  idKey?: "id" | "value"; // content mein is naam se pakki pehchan jati hai
  locked?: boolean; // add / delete band (database ki value se juri hui)
};
export type Field = ChoiceField | TextField | SharedField | ImageField | ImagesField | ThemeField | ListField;
export type Group = { title: string; help?: string; fields: Field[] };
export type Section = {
  id: string;
  title: string;
  help: string; // Urdu mein
  preview: string; // preview mein kaun sa safha khule
  owner?: boolean;
  own?: string; // apna alag menu link (warna "Website content" ki fehrist mein)
  groups: Group[];
};

// Admin ke chunne ke liye icons (components/ui.tsx mein bane hue)
export const iconChoices: { name: IconName; label: string }[] = [
  { name: "book", label: "Book" },
  { name: "cap", label: "Graduation cap" },
  { name: "school", label: "School" },
  { name: "hands", label: "People" },
  { name: "heart", label: "Heart" },
  { name: "medical", label: "Medical" },
  { name: "bag", label: "School bag" },
  { name: "box", label: "Box" },
  { name: "moon", label: "Moon" },
  { name: "chart", label: "Growth chart" },
  { name: "clock", label: "Clock" },
  { name: "check", label: "Tick" },
  { name: "globe", label: "Globe" },
];

// ---------- chhote madadgar, taa ke neeche fehrist saaf rahe ----------
type Opt = Partial<Omit<TextField, "kind" | "path" | "label">>;
const text = (path: string, label: string, opt: Opt = {}): TextField => ({ kind: "text", path, label, ...opt });
const long = (path: string, label: string, opt: Opt = {}) => text(path, label, { long: true, ...opt });
const shared = (path: string, label: string, format: Format, opt: { optional?: boolean; help?: string } = {}): SharedField => ({ kind: "shared", path, label, format, ...opt });
const image = (path: string, label: string): ImageField => ({ kind: "image", path, label });
const images = (path: string, label: string, min: number, max = min): ImagesField => ({ kind: "images", path, label, min, max });
const choice = (path: string, label: string, options: [string, string][], help?: string): ChoiceField => ({ kind: "choice", path, label, help, options: options.map(([value, l]) => ({ value, label: l })) });
const icon: IconField = { kind: "icon", path: "icon", label: "Icon" };
const list = (path: string, label: string, item: string, fields: ItemField[], opt: Partial<ListField> = {}): ListField => ({ kind: "list", path, label, item, fields, min: 1, max: 30, ...opt });
const badge = (path: string) => text(path, "Small label above the heading", { optional: true, help: "Leave empty to hide it." });
const colored = (path: string, within?: string) =>
  text(path, "Coloured words", { optional: true, within, help: "Copy these words exactly from the heading. Leave empty for no colour." });

// Unwan + label + rangeen lafz. "parts" = is hisse mein asal mein kya kya hai.
function heading(prefix: string, parts: ("badge" | "highlight" | "text")[] = ["badge", "highlight"]): TextField[] {
  return [
    ...(parts.includes("badge") ? [badge(`${prefix}.badge`)] : []),
    text(`${prefix}.title`, "Heading"),
    ...(parts.includes("highlight") ? [colored(`${prefix}.highlight`, `${prefix}.title`)] : []),
    ...(parts.includes("text") ? [long(`${prefix}.text`, "Text under the heading")] : []),
  ];
}
const banner = (page: string, opt: { autoText?: boolean } = {}): Group => ({
  title: "Top banner",
  fields: [
    text(`${page}.metaTitle`, "Short page name"),
    ...heading(`${page}.hero`),
    long(`${page}.hero.text`, "Text", opt.autoText ? { auto: true, help: "Leave empty to use the site slogan automatically." } : {}),
    image(`${page}.hero.image`, "Banner photo"),
  ],
});
const labelsOf = (path: string, title: string, names: string[]): Group => ({
  title,
  help: "You can change the wording. The choices themselves are fixed, because saved forms depend on them.",
  fields: names.map((n, i) => text(`${path}.${i}.label`, n)),
});
const seoPages = { home: "Home", about: "About", hostel: "Education & Hostel", activities: "Activities", gallery: "Gallery", admission: "Admission", donate: "Donate", contact: "Contact" };

export const sections: Section[] = [
  {
    id: "general",
    title: "Name, menu and footer",
    help: "ادارے کا نام، مینو، فوٹر اور چھوٹے بٹنوں کی لکھائی۔",
    preview: "/",
    groups: [
      {
        title: "Organisation",
        fields: [
          text("site.name", "Name"),
          text("site.subtitle", "Small line under the name"),
          text("site.city", "City"),
          text("site.tagline", "Slogan (large heading on the home page)"),
          text("site.taglineBadge", "Small label above the slogan"),
          long("site.aboutShort", "Short introduction (footer)"),
          long("site.description", "Description for Google"),
          text("site.motto", "Motto (bottom of every page)"),
        ],
      },
      {
        title: "Menu",
        fields: ["Home", "About", "Hostel", "Activities", "Gallery", "Admission", "Contact"].map((n, i) => text(`nav.${i}.label`, `Menu: ${n}`)),
      },
      {
        title: "Footer",
        fields: [
          text("footer.ctaTitle", "Heading of the coloured strip"),
          colored("footer.ctaHighlight", "footer.ctaTitle"),
          text("footer.ctaButton", "Button"),
          text("footer.linksTitle", "Title of the links column"),
          text("footer.contactTitle", "Title of the contact column"),
          text("footer.bankTitle", "Title of the bank column"),
          text("footer.facebookLabel", "Word for Facebook"),
          text("footer.copyright", "Copyright line", { auto: true, help: "Leave empty to use the name and city automatically." }),
        ],
      },
      {
        title: "Donation call to action",
        help: "Shown near the end of the Home, About, Hostel and Activities pages. The heading is also in the Donate bar on phones, so keep it short.",
        fields: [text("donateCta.title", "Heading"), long("donateCta.text", "Text", { optional: true })],
      },
      {
        title: "Buttons and small words",
        fields: [
          text("labels.donate", "Donate button"),
          text("labels.readMore", "Read more button"),
          text("labels.whatsappContact", "WhatsApp button"),
          text("labels.registered", "Registered institution"),
          text("labels.registrationNo", "Registration number"),
          text("labels.phone", "Phone"),
          text("labels.menu", "Menu"),
          text("labels.copy", "Copy button"),
          text("labels.copied", "Copy button after copying"),
          text("labels.skipLink", "Skip to content (keyboard users)"),
          text("labels.logoAlt", "Logo description (blind visitors)"),
          text("labels.switchTo", "Language button"),
          text("labels.switchToHint", "Language button hint"),
        ],
      },
      {
        title: "Language question on the first visit",
        help: "Shown on English pages only, so only the English column is used.",
        fields: [
          text("banner.question", "Question in English"),
          text("banner.questionUrdu", "Question in Urdu"),
          text("banner.urduButton", "Urdu button"),
          text("banner.englishButton", "English button"),
          text("banner.close", "Close"),
        ],
      },
      {
        title: "Words used in all forms",
        fields: [
          text("forms.select", "Empty choice in a list"),
          text("forms.sending", "While sending"),
          text("forms.demoNote", "Note when the database is not connected"),
        ],
      },
    ],
  },
  {
    id: "home",
    title: "Home page",
    help: "پہلے صفحے کی لکھائی اور تصویریں۔",
    preview: "/",
    groups: [
      {
        title: "Top of the page",
        help: "The large heading is the slogan in “Name, menu and footer”.",
        fields: [
          text("homePage.hero.highlight", "Coloured words in the slogan", { optional: true, help: "Copy these words exactly from the slogan." }),
          long("homePage.hero.text", "Text"),
          text("homePage.hero.applyButton", "Admission button"),
          ...[0, 1, 2].flatMap((i) => [image(`homePage.hero.photos.${i}.src`, `Photo ${i + 1}`), text(`homePage.hero.photos.${i}.alt`, `Photo ${i + 1}: description`)]),
          text("homePage.hero.teamCard", "Team card"),
          text("homePage.hero.careCard.value", "Care card: large text"),
          text("homePage.hero.careCard.label", "Care card: small text"),
          text("homePage.hero.tourCard.label", "Tour card: small label"),
          text("homePage.hero.tourCard.title", "Tour card: title"),
          text("homePage.hero.tourCard.place", "Tour card: place"),
        ],
      },
      { title: "Four principles", fields: [list("pillars", "Principles", "principle", [text("title", "Title"), text("sub", "Small text", { optional: true }), icon], { max: 8 })] },
      {
        title: "Welcome",
        fields: [
          ...heading("homePage.welcome"),
          image("homePage.welcome.image", "Photo"),
          text("homePage.welcome.imageAlt", "Photo description"),
          list("highlights", "Key facts", "fact", [text("value", "Large text"), text("label", "Small text")], { max: 8 }),
        ],
      },
      { title: "Aims (heading)", help: "The aims themselves are on the About page.", fields: heading("homePage.mission") },
      { title: "Activities (heading)", fields: [...heading("homePage.activities"), text("homePage.activities.button", "Button")] },
      {
        title: "Hadith",
        fields: [shared("hadith.arabic", "Arabic text", "arabic"), long("hadith.translation", "Translation"), text("hadith.source", "Source")],
      },
      { title: "Hostel", fields: [...heading("homePage.hostel", ["badge", "highlight", "text"]), text("homePage.hostel.button", "Button"), images("homePage.hostel.images", "Photos", 4)] },
      {
        title: "Sponsorship",
        fields: [
          ...heading("homePage.sponsorship", ["badge", "highlight", "text"]),
          text("homePage.sponsorship.cards.0.title", "Card 1: title"),
          long("homePage.sponsorship.cards.0.text", "Card 1: text", { auto: true, help: "Leave empty to list the future plans automatically." }),
          image("homePage.sponsorship.cards.0.image", "Card 1: photo"),
          text("homePage.sponsorship.cards.1.title", "Card 2: title"),
          long("homePage.sponsorship.cards.1.text", "Card 2: text"),
          image("homePage.sponsorship.cards.1.image", "Card 2: photo"),
        ],
      },
    ],
  },
  {
    id: "about",
    title: "About page",
    help: "تعارف، مقاصد، پیغامات اور عملہ۔",
    preview: "/about",
    groups: [
      banner("aboutPage", { autoText: true }),
      {
        title: "Introduction",
        fields: [
          ...heading("aboutPage.intro", ["badge"]),
          list("intro", "Paragraphs", "paragraph", [long("", "Paragraph")], { max: 12, help: "The home page shows paragraphs 1 and 3." }),
          image("aboutPage.intro.image", "Photo"),
        ],
      },
      ...(["patron", "director"] as const).map((who) => ({
        title: who === "patron" ? "Message from the Chief Patron" : "Message from the Director General",
        fields: [
          text(`messages.${who}.title`, "Heading"),
          text(`messages.${who}.role`, "Position"),
          text(`messages.${who}.name`, "Name"),
          image(`messages.${who}.image`, "Photo"),
          list(`messages.${who}.paragraphs`, "Paragraphs", "paragraph", [long("", "Paragraph")], { max: 12 }),
        ],
      })),
      { title: "Bismillah", fields: [shared("aboutPage.bismillah", "Arabic text", "arabic")] },
      {
        title: "Aims and objectives",
        fields: [...heading("aboutPage.objectives"), image("aboutPage.objectives.image", "Photo"), list("objectives", "Aims", "aim", [long("text", "Aim"), icon])],
      },
      {
        title: "Staff",
        fields: [
          ...heading("aboutPage.team"),
          list("team", "People", "person", [text("name", "Name"), text("role", "Position"), text("degree", "Qualification", { optional: true }), image("image", "Photo")], { max: 60 }),
        ],
      },
      {
        title: "Quotes",
        help: "Also shown on the home page.",
        fields: [list("quotes", "Quotes", "quote", [text("title", "Heading"), long("text", "Quote"), text("by", "Who said it"), image("image", "Photo")], { max: 10 })],
      },
    ],
  },
  {
    id: "hostel",
    title: "Education and hostel page",
    help: "ہاسٹل کا نظام، سہولیات اور میڈیکل۔",
    preview: "/hostel",
    groups: [
      banner("hostelPage"),
      {
        title: "Hostel system",
        fields: [
          ...heading("hostelPage.system", ["badge", "highlight", "text"]),
          list("hostelActivities", "Daily activities", "activity", [text("", "Activity")]),
          images("hostelPage.system.images", "Photos", 3),
        ],
      },
      {
        title: "Facilities and features",
        fields: [
          ...heading("hostelPage.facilities"),
          text("hostelPage.facilities.facilitiesTitle", "Title of the first list"),
          list("facilities", "Facilities", "facility", [text("", "Facility")], { help: "Also shown on the home page." }),
          text("hostelPage.facilities.featuresTitle", "Title of the second list"),
          list("features", "Features", "feature", [text("", "Feature")]),
          images("hostelPage.facilities.images", "Photos", 1, 12),
        ],
      },
      { title: "Medical", fields: [...heading("hostelPage.medical", ["badge", "highlight", "text"]), text("hostelPage.medical.button", "Button"), images("hostelPage.medical.images", "Photos", 3)] },
    ],
  },
  {
    id: "activities",
    title: "Activities page",
    help: "پروگرام، کامیابیاں، مستقبل کے منصوبے اور مہمان۔",
    preview: "/activities",
    groups: [
      banner("activitiesPage"),
      {
        title: "Programs",
        fields: [
          list("programs", "Programs", "program", [text("title", "Title"), badge("badge"), long("text", "Text"), images("images", "Photos", 1, 4)], {
            idKey: "id",
            help: "The first program is shown large on the home page, and the next four beside it.",
          }),
          long("studyVisitsText", "Study visits: long text", { help: "Shown on the Activities page instead of the short text of the “Study Visits” program." }),
        ],
      },
      {
        title: "Achievement",
        fields: [
          text("activitiesPage.achievementsLink", "Name in the quick links"),
          badge("activitiesPage.achievements.badge"),
          text("achievement.title", "Heading"),
          colored("activitiesPage.achievements.highlight", "achievement.title"),
          long("achievement.text", "Text"),
          images("achievement.images", "Photos", 4),
          text("activitiesPage.achievements.constructionTitle", "Title of the construction photos"),
          images("achievement.construction", "Construction photos", 4),
        ],
      },
      {
        title: "Future plans",
        fields: [
          text("activitiesPage.futureLink", "Name in the quick links"),
          ...heading("activitiesPage.future", ["badge", "highlight", "text"]),
          list("futurePlans", "Plans", "plan", [text("title", "Title"), badge("badge"), long("text", "Text"), image("image", "Photo")], { max: 12 }),
          text("activitiesPage.future.button", "Button"),
        ],
      },
      { title: "Visitors", fields: [...heading("activitiesPage.visitors", ["badge", "highlight", "text"]), images("activitiesPage.visitors.images", "Photos", 1, 30)] },
    ],
  },
  {
    id: "gallery",
    title: "Gallery page",
    help: "گیلری کے البم اور تصویریں۔",
    preview: "/gallery",
    groups: [
      banner("galleryPage"),
      { title: "Albums", fields: [list("galleryAlbums", "Albums", "album", [text("title", "Album name"), images("images", "Photos", 1, 80)], { idKey: "id" })] },
      {
        title: "Buttons",
        fields: [
          text("galleryPage.allPhotos", "All photos"),
          text("galleryPage.close", "Close"),
          text("galleryPage.previous", "Previous photo"),
          text("galleryPage.next", "Next photo"),
        ],
      },
    ],
  },
  {
    id: "admission",
    title: "Admission page",
    help: "داخلے کا طریقہ، دستاویزات اور داخلہ فارم کی لکھائی۔",
    preview: "/admission",
    groups: [
      banner("admissionPage"),
      {
        title: "Important information",
        fields: [text("admissionPage.info.title", "Heading"), list("admissionPage.info.items", "Points", "point", [text("", "Point", { long: true })], { max: 12 })],
      },
      {
        title: "Open / closed box",
        help: "The notices, dates, fee, classes and test centres are in Admission settings (owner).",
        fields: [
          text("admissionPage.status.openTitle", "Heading when open"),
          text("admissionPage.status.closedTitle", "Heading when closed"),
          long("admissionPage.status.openDefault", "Open: text if no notice is written"),
          long("admissionPage.status.closedDefault", "Closed: text if no notice is written"),
          text("admissionPage.status.opens", "Before the opening date"),
          text("admissionPage.status.closes", "Before the closing date"),
          text("admissionPage.status.classes", "Classes"),
          text("admissionPage.status.centres", "Entry test centres"),
          text("admissionPage.status.fee", "Registration fee"),
          text("admissionPage.status.testDate", "Entry test date"),
          text("admissionPage.status.pakistanTime", "Words for Pakistan time"),
          text("admissionPage.status.contactTitle", "Heading above the contact details"),
          text("admissionPage.status.applyButton", "Home page button when open"),
          text("admissionPage.status.detailsButton", "Home page button when closed"),
        ],
      },
      {
        title: "How admission works",
        fields: [
          ...heading("admissionPage.process"),
          list("admission.steps", "Steps", "step", [text("", "Step")], { max: 9 }),
          text("admissionPage.process.documentsTitle", "Title of the documents list"),
          list("admission.requiredDocuments", "Documents", "document", [text("", "Document")]),
          images("admissionPage.process.images", "Photos", 3),
        ],
      },
      { title: "Form heading", fields: heading("admissionPage.form", ["badge", "highlight", "text"]) },
      {
        title: "Form: student",
        help: "A star (*) is added automatically where an answer is required.",
        fields: [
          text("forms.admission.studentInfo", "Title of this part"),
          text("forms.admission.studentName", "Student's name"),
          text("forms.admission.fatherName", "Father's name"),
          text("forms.admission.dateOfBirth", "Date of birth"),
          text("forms.admission.nationality", "Nationality"),
          text("forms.admission.nationalityDefault", "Nationality: already filled in", { optional: true }),
          text("forms.admission.bForm", "B-Form number"),
          text("forms.admission.gender", "Gender"),
          text("forms.admission.religion", "Religion"),
          text("forms.admission.fatherCnic", "Father's CNIC number"),
          text("forms.admission.fatherCnicHelp", "Small text under the father's CNIC"),
        ],
      },
      labelsOf("forms.admission.genderOptions", "Gender: choices", ["Male", "Female"]),
      {
        title: "Form: parents",
        help: "A star (*) is added automatically where an answer is required.",
        fields: [
          text("forms.admission.parentsInfo", "Title of this part"),
          text("forms.admission.fatherAlive", "Question: is the father alive?"),
          text("forms.admission.fatherDeath", "Date of father's death"),
          text("forms.admission.motherAlive", "Question: is the mother alive?"),
          text("forms.admission.motherDeath", "Date of mother's death"),
        ],
      },
      labelsOf("forms.admission.fatherAliveOptions", "Is the father alive: choices", ["Yes", "No"]),
      labelsOf("forms.admission.motherAliveOptions", "Is the mother alive: choices", ["Yes", "No"]),
      {
        title: "Form: education",
        help: "A star (*) is added automatically where an answer is required.",
        fields: [
          text("forms.admission.educationInfo", "Title of this part"),
          text("forms.admission.applyingClass", "Class applying for"),
          text("forms.admission.lastClass", "Last class passed"),
          text("forms.admission.previousSchool", "Previous school"),
          text("forms.admission.testCentre", "Entry test centre"),
        ],
      },
      {
        title: "Form: guardian and contact",
        help: "A star (*) is added automatically where an answer is required.",
        fields: [
          text("forms.admission.guardianInfo", "Title of this part"),
          text("forms.admission.guardianName", "Guardian's name"),
          text("forms.admission.guardianHelp", "Small text under the guardian's name"),
          text("forms.admission.guardianRelation", "Relationship with student"),
          text("forms.admission.guardianCnic", "Guardian's CNIC number"),
          text("forms.admission.contactNumber", "Contact number"),
          text("forms.admission.whatsappNumber", "WhatsApp number"),
          text("forms.admission.sameAsContact", "Tick box: same number"),
          text("forms.admission.address", "Address"),
        ],
      },
      {
        title: "Form: fee",
        help: "The bank and Easypaisa numbers come from Payment details. The amount is in Admission settings (owner).",
        fields: [
          text("forms.admission.paymentInfo", "Title of this part"),
          text("forms.admission.feeLabel", "Fee: label"),
          long("forms.admission.paymentText", "Text"),
          text("forms.admission.transactionId", "Transaction ID"),
        ],
      },
      {
        title: "Form: documents to upload",
        fields: [
          text("forms.admission.uploadsInfo", "Title of this part"),
          long("forms.admission.uploadsText", "Text"),
          text("forms.admission.receipt", "Payment receipt"),
          text("forms.admission.deathCertificate", "Father's death certificate"),
          long("forms.admission.deathCertificateNote", "Note when the death certificate upload is hidden"),
          text("forms.admission.photo", "Passport size photo"),
          text("forms.admission.guardianCnicFile", "Parent or caretaker CNIC"),
          text("forms.admission.optional", "Word for optional"),
          text("forms.admission.fileTypes", "Allowed files"),
          text("forms.admission.photoTypes", "Allowed files for the photo"),
          text("forms.admission.chooseFile", "Choose button"),
          text("forms.admission.removeFile", "Remove button"),
          text("forms.admission.preparing", "While a file is prepared"),
          text("forms.admission.uploading", "While a file is uploading"),
          text("forms.admission.uploaded", "When a file is uploaded"),
        ],
      },
      {
        title: "Form: declaration and sending",
        fields: [
          text("forms.admission.declarationInfo", "Title of this part"),
          long("forms.admission.declaration", "Declaration"),
          long("forms.admission.bringNote", "Note under the form"),
          text("forms.admission.submit", "Send button"),
        ],
      },
      {
        title: "Form: error messages",
        fields: [
          text("forms.admission.errors.required", "Empty answer"),
          text("forms.admission.errors.choose", "Nothing chosen"),
          text("forms.admission.errors.date", "Wrong date of birth"),
          text("forms.admission.errors.bForm", "Wrong B-Form number"),
          text("forms.admission.errors.cnic", "Wrong CNIC number"),
          text("forms.admission.errors.deathDate", "Wrong date of death"),
          text("forms.admission.errors.phone", "Wrong phone number"),
          text("forms.admission.errors.fileMissing", "File missing"),
          text("forms.admission.errors.fileType", "Wrong kind of file"),
          text("forms.admission.errors.photoType", "Wrong kind of photo"),
          text("forms.admission.errors.fileSize", "File too large"),
          text("forms.admission.errors.upload", "Upload failed (beside the file)"),
          text("forms.admission.errors.declaration", "Declaration not ticked"),
          long("forms.admission.checkFields", "Some answers need correcting"),
          long("forms.admission.uploadFailed", "Upload failed (whole form)"),
          long("forms.admission.error", "Form could not be sent"),
          long("forms.admission.closedNow", "Admissions closed while filling in the form"),
          long("forms.admission.choiceGone", "Chosen class or centre is no longer available"),
        ],
      },
      {
        title: "After sending",
        fields: [
          text("forms.admission.successTitle", "Heading"),
          long("forms.admission.successText", "Before the tracking number"),
          text("forms.admission.successCentre", "Before the test centre"),
          long("forms.admission.successBring", "What happens next"),
        ],
      },
      {
        title: "Printed form",
        help: "The affidavit is not here. It is a legal text, so only your developer can change it.",
        fields: [
          text("forms.admissionPrint.button", "Print button"),
          long("forms.admissionPrint.instruction", "What to do with the form"),
          long("forms.admissionPrint.pdfHelp", "Help: save as PDF"),
          long("forms.admissionPrint.warning", "Warning before leaving"),
          long("forms.admissionPrint.blocked", "Help: nothing happens"),
          text("forms.admissionPrint.place", "Line under the name"),
          text("forms.admissionPrint.title", "Title"),
          text("forms.admissionPrint.tracking", "Tracking number"),
          text("forms.admissionPrint.submitted", "Date sent"),
          text("forms.admissionPrint.photoBox", "Empty photo box"),
          text("forms.admissionPrint.student", "Part 1"),
          text("forms.admissionPrint.fullName", "Full name"),
          text("forms.admissionPrint.fatherName", "Father's name"),
          text("forms.admissionPrint.fatherCnic", "Father's CNIC"),
          text("forms.admissionPrint.gender", "Gender"),
          text("forms.admissionPrint.birth", "Date of birth"),
          text("forms.admissionPrint.religion", "Religion"),
          text("forms.admissionPrint.nationality", "Nationality"),
          text("forms.admissionPrint.bForm", "B-Form number"),
          text("forms.admissionPrint.orphan", "Part 2"),
          text("forms.admissionPrint.father", "Father"),
          text("forms.admissionPrint.mother", "Mother"),
          text("forms.admissionPrint.alive", "Alive"),
          text("forms.admissionPrint.deceased", "Deceased"),
          text("forms.admissionPrint.fatherDeath", "Date of father's death"),
          text("forms.admissionPrint.motherDeath", "Date of mother's death"),
          text("forms.admissionPrint.supporting", "Supporting documents"),
          text("forms.admissionPrint.yes", "Yes"),
          text("forms.admissionPrint.no", "No"),
          text("forms.admissionPrint.academic", "Part 3"),
          text("forms.admissionPrint.applyingClass", "Class for admission"),
          text("forms.admissionPrint.previousSchool", "Previous school"),
          text("forms.admissionPrint.lastClass", "Last class passed"),
          text("forms.admissionPrint.guardian", "Part 4"),
          text("forms.admissionPrint.guardianName", "Guardian's name"),
          text("forms.admissionPrint.relation", "Relationship"),
          text("forms.admissionPrint.relationFather", "Relationship: father"),
          text("forms.admissionPrint.cnic", "CNIC number"),
          text("forms.admissionPrint.phone", "Contact number"),
          text("forms.admissionPrint.address", "Address"),
          text("forms.admissionPrint.test", "Part 5"),
          text("forms.admissionPrint.centre", "Test centre"),
          text("forms.admissionPrint.testDate", "Test date"),
          text("forms.admissionPrint.whatsapp", "WhatsApp number"),
          text("forms.admissionPrint.fee", "Fee"),
          text("forms.admissionPrint.transaction", "Transaction ID"),
          text("forms.admissionPrint.uploaded", "Uploaded documents"),
          text("forms.admissionPrint.declared", "Declaration"),
          text("forms.admissionPrint.office", "Office part"),
          text("forms.admissionPrint.admissionNo", "Admission number"),
          text("forms.admissionPrint.classAssigned", "Class assigned"),
          text("forms.admissionPrint.admissionDate", "Date of admission"),
          text("forms.admissionPrint.remarks", "Remarks"),
          text("forms.admissionPrint.signature", "Authorized signature"),
          text("forms.admissionPrint.schoolStamp", "School stamp"),
          text("forms.admissionPrint.documents", "Documents list"),
          text("forms.admissionPrint.copy", "Student copy"),
          text("forms.admissionPrint.studentName", "Student copy: name"),
          text("forms.admissionPrint.copyClass", "Student copy: class"),
          text("forms.admissionPrint.regNo", "Student copy: registration number"),
          text("forms.admissionPrint.date", "Student copy: date"),
          text("forms.admissionPrint.stamp", "Student copy: stamp"),
        ],
      },
      {
        ...labelsOf("forms.admission.fatherStatusOptions", "Father's status in old applications", ["Martyred", "Deceased", "Living (needy)"]),
        help: "Only shown in the admin panel, for applications sent with the old form.",
      },
    ],
  },
  {
    id: "donate",
    title: "Donate page",
    help: "عطیہ کے صفحے کی لکھائی۔ بینک اور والٹ نمبر “Payment details” میں ہیں۔",
    preview: "/donate",
    groups: [
      banner("donatePage"),
      {
        title: "Ways to donate",
        help: "Account numbers are changed in “Payment details”.",
        fields: [
          ...heading("donatePage.channels", ["badge", "highlight", "text"]),
          text("donatePage.channels.bankLabel", "Bank card title"),
          text("donatePage.channels.bankFields.title", "Word for account title"),
          text("donatePage.channels.bankFields.account", "Word for account number"),
          text("donatePage.channels.bankFields.iban", "Word for IBAN"),
          text("donatePage.channels.bankFields.branch", "Word for branch code"),
          text("donatePage.channels.whatsappButton", "WhatsApp button"),
          long("donatePage.channels.whatsappMessage", "Message prepared for WhatsApp"),
        ],
      },
      {
        title: "Types of donation",
        fields: [
          ...heading("donatePage.categories"),
          long("donationIntro", "Text under the heading"),
          list("donationTypes", "Types", "type", [text("label", "Name"), text("sub", "Small text", { optional: true }), image("image", "Photo")], {
            idKey: "value",
            locked: true,
            help: "You can rename, reorder or hide a type. Types cannot be added or deleted, because saved donations depend on them.",
          }),
          long("donatePage.categories.note", "Note about Zakat"),
        ],
      },
      { title: "Form heading", fields: heading("donatePage.form", ["badge", "highlight", "text"]) },
      {
        title: "Form questions",
        fields: [
          text("forms.donation.name", "Name"),
          text("forms.donation.phone", "Phone"),
          text("forms.donation.email", "Email"),
          text("forms.donation.city", "City"),
          text("forms.donation.type", "Donation type"),
          text("forms.donation.amount", "Amount"),
          text("forms.donation.method", "Method"),
          text("forms.donation.reference", "Transaction ID"),
          text("forms.donation.message", "Message"),
          text("forms.donation.messagePlaceholder", "Message: example", { optional: true }),
          text("forms.donation.submit", "Send button"),
          text("forms.donation.successTitle", "Success: heading"),
          long("forms.donation.successText", "Success: text"),
          long("forms.donation.error", "Error message"),
        ],
      },
      labelsOf("forms.donation.methods", "Payment methods: choices", ["Bank transfer", "Easypaisa", "JazzCash", "Cash", "Not sent yet"]),
    ],
  },
  {
    id: "contactpage",
    title: "Contact page and FAQs",
    help: "رابطہ کے صفحے کی لکھائی اور عام سوالات۔",
    preview: "/contact",
    groups: [
      banner("contactPage"),
      { title: "Questions and answers", fields: [...heading("contactPage.faqs"), list("faqs", "Questions", "question", [text("q", "Question"), long("a", "Answer")], { max: 40 })] },
      {
        title: "Contact cards",
        fields: [
          text("contactPage.cards.address", "Word for address"),
          text("contactPage.cards.phone", "Word for phone"),
          text("contactPage.cards.email", "Word for email"),
          text("contactPage.cards.facebook", "Word for Facebook"),
          text("contactPage.whatsappButton", "WhatsApp button"),
          text("contactPage.mapTitle", "Map description"),
          text("contactPage.directionsButton", "Directions button"),
        ],
      },
      {
        title: "Form",
        fields: [
          ...heading("contactPage.form"),
          text("forms.contact.name", "Name"),
          text("forms.contact.phone", "Phone"),
          text("forms.contact.email", "Email"),
          text("forms.contact.kind", "Message type"),
          text("forms.contact.message", "Message"),
          text("forms.contact.submit", "Send button"),
          text("forms.contact.successTitle", "Success: heading"),
          long("forms.contact.successText", "Success: text"),
          long("forms.contact.error", "Error message"),
        ],
      },
      labelsOf("forms.contact.kinds", "Message type: choices", ["Question", "Complaint", "Suggestion", "Volunteer"]),
    ],
  },
  {
    id: "contact",
    own: "/admin/contact",
    title: "Contact details",
    help: "فون، واٹس ایپ، ای میل، پتہ اور فیس بک۔ یہ پوری ویب سائٹ پر ایک ساتھ بدلتے ہیں۔",
    preview: "/contact",
    groups: [
      {
        title: "Phone and email",
        fields: [
          list("site.phones", "Phone numbers", "phone number", [shared("", "Phone", "phone")], { max: 4, help: "The first number is used by the call button at the top." }),
          shared("site.whatsapp", "WhatsApp number", "whatsapp", { help: "Only digits, starting with 92. Example: 923001234567" }),
          shared("site.email", "Email", "email"),
        ],
      },
      {
        title: "Address and social links",
        fields: [
          long("site.address", "Address"),
          shared("site.mapQuery", "Place to show on Google Maps", "plain"),
          shared("site.mapUrl", "Google Maps link (Get Directions button)", "mapUrl", { help: "In Google Maps, open the place, press Share and copy the link." }),
          shared("site.facebookUrl", "Facebook page link", "url"),
          text("site.facebookName", "Facebook page name"),
          shared("site.registration", "Registration number", "plain"),
        ],
      },
    ],
  },
  {
    id: "highlights",
    own: "/admin/highlights",
    title: "Highlights",
    help: "ویب سائٹ کے نیچے خبروں کی طرح چلتی ہوئی پٹی۔ یہاں سے جملے لکھیں، تاریخ لگائیں، یا پوری پٹی بند کریں۔",
    preview: "/",
    groups: [
      {
        title: "Strip",
        fields: [
          choice("ticker.enabled", "Show the strip", [["on", "On"], ["off", "Off"]]),
          choice("ticker.place", "Show on", [["home", "Home page only"], ["all", "All pages"]]),
          choice("ticker.speed", "Speed", [["slow", "Slow"], ["normal", "Normal"], ["fast", "Fast"]]),
        ],
      },
      {
        title: "Captions",
        help: "Use Hide to keep a caption for later. Do not write anything secret, even with a future date: it can be found in the page's code before it is shown.",
        fields: [
          list(
            "ticker.captions",
            "Captions",
            "caption",
            [
              text("text", "Caption", { max: tickerLimits.text, help: `Up to ${tickerLimits.text} letters. Plain text only.` }),
              shared("link", "Link (optional)", "link", { optional: true, help: "A page of this website, for example /donate, or a link that starts with https://" }),
              { kind: "moment", path: "start", label: "Show from (optional)" },
              { kind: "moment", path: "end", label: "Show until (optional)", after: "start" },
            ],
            { min: 0, max: tickerLimits.captions },
          ),
        ],
      },
      {
        title: "Automatic admission caption",
        help: "Shown first, only while admissions are open. Write [start] and [end] where the dates go. The dates come from Admission settings. There is a start date only if admissions opened by themselves on a date.",
        fields: [
          choice("ticker.admission.enabled", "Show this caption", [["on", "On"], ["off", "Off"]]),
          text("ticker.admission.both", "With both dates", { max: tickerLimits.text }),
          text("ticker.admission.startOnly", "With only a start date", { max: tickerLimits.text }),
          text("ticker.admission.endOnly", "With only an end date", { max: tickerLimits.text }),
          text("ticker.admission.noDates", "With no dates", { max: tickerLimits.text }),
        ],
      },
      {
        title: "Small words",
        fields: [
          text("ticker.label", "Label on the strip", { max: 20 }),
          text("ticker.pause", "Pause button (read by screen readers)"),
          text("ticker.play", "Play button (read by screen readers)"),
        ],
      },
    ],
  },
  {
    id: "payment",
    own: "/admin/payment",
    owner: true,
    title: "Payment details",
    help: "بینک، ایزی پیسہ اور جاز کیش۔ لوگ انہی نمبروں پر رقم بھیجتے ہیں، اس لیے ہر نمبر دو دفعہ دیکھیں۔",
    preview: "/donate",
    groups: [
      {
        title: "Bank account",
        fields: [
          shared("bank.bankName", "Bank name", "plain"),
          shared("bank.title", "Account title", "plain"),
          shared("bank.account", "Account number", "digits"),
          shared("bank.iban", "IBAN", "iban"),
          shared("bank.branch", "Branch code", "digits"),
        ],
      },
      {
        title: "Mobile wallets",
        fields: [list("wallets", "Wallets", "wallet", [shared("name", "Service", "plain"), shared("holder", "Account holder", "plain"), shared("number", "Number", "phone")], { max: 6 })],
      },
    ],
  },
  {
    id: "appearance",
    own: "/admin/appearance",
    title: "Appearance",
    help: "لوگو اور ویب سائٹ کے رنگ۔",
    preview: "/",
    groups: [
      { title: "Logo", help: "A square PNG with a transparent or white background works best.", fields: [image("appearance.logo", "Logo")] },
      { title: "Colours", fields: [{ kind: "theme", path: "appearance.theme", label: "Colour theme" }] },
    ],
  },
  {
    id: "seo",
    own: "/admin/seo",
    title: "SEO (Google)",
    help: "گوگل میں نظر آنے والا عنوان اور تفصیل۔ خالی چھوڑیں تو صفحے کی اپنی لکھائی استعمال ہوتی ہے۔",
    preview: "/",
    groups: Object.entries(seoPages).map(([id, title]) => ({
      title,
      fields: [
        text(`seo.${id}.title`, "Title", { optional: true, help: "Best under 60 letters. Leave empty to use the page name." }),
        long(`seo.${id}.description`, "Description", { optional: true, help: "Best under 160 letters. Leave empty to use the text of the page." }),
      ],
    })),
  },
];

export const sectionById = (id: string) => sections.find((s) => s.id === id);
export const fieldsOf = (s: Section) => s.groups.flatMap((g) => g.fields);
