// English translation by AI: client should review.
// =====================================================================
//  ANGREZI (ENGLISH) WEBSITE KA SARA TEXT YAHAN HAI  (safhe: /en/...)
//  Ye "lib/content/ur.ts" ka tarjuma hai. Dono files ki shakal (keys)
//  bilkul ek jaisi rehni chahiye: TypeScript khud check karta hai.
//  Phone, email aur bank numbers "lib/content/shared.ts" mein hain.
// =====================================================================

import { bank, contact, wallets } from "./shared";
import type { Content } from "./ur";

const site: Content["site"] = {
  name: "Baqiyatullah Welfare Foundation",
  subtitle: "Education | Training | Human Service", // naam ke neeche chhoti likhai (header, footer)
  city: "Islamabad",
  tagline: "A Shining Beacon of Education and Training",
  taglineBadge: "Education | Training | Human Service",
  aboutShort: "An institution for the sponsorship, education and upbringing of orphans, children of martyrs and needy children.",
  description:
    "Baqiyatullah Welfare Foundation, Islamabad: an institution for the sponsorship, education, boarding and upbringing of orphans, children of martyrs and needy children.",
  motto: "From Knowledge to Action, From Service to Satisfaction",
  address: "Baqiyatullah Welfare Foundation, Kahuta Road, Azeem Town, Sihala, Islamabad",
  facebookName: "Baqiyatullah Education System Orphanage Islamabad",
  ...contact,
};

const nav: Content["nav"] = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/hostel", label: "Education & Hostel" },
  { href: "/activities", label: "Activities" },
  { href: "/gallery", label: "Gallery" },
  { href: "/admission", label: "Admission" },
  { href: "/contact", label: "Contact" },
];

// sub = "": angrezi safhe par neeche chhote lafz ki zaroorat nahi
const pillars: Content["pillars"] = [
  { title: "Quality Education", sub: "", icon: "book" },
  { title: "Character Building", sub: "", icon: "hands" },
  { title: "Human Service", sub: "", icon: "heart" },
  { title: "Brighter Future", sub: "", icon: "chart" },
];

const highlights: Content["highlights"] = [
  { value: "24/7", label: "Supervision and boarding" },
  { value: "Matric to FSc", label: "Our education goal" },
  { value: "Quran Tajweed", label: "Special classes in religious education" },
  { value: "2024", label: "Officially registered institution" },
];

const intro: Content["intro"] = [
  "For a long time, our country Pakistan has faced many problems and hardships. On one side, poverty, ignorance and unemployment have made life difficult for people; on the other, terrorism, killing and unrest have destroyed thousands of families, and hundreds of thousands of people, especially innocent children, are forced to live as orphans, deprived and without support.",
  "Deprived of education, health, upbringing and the basic necessities of life, these children fall victim to social problems. Across the world, and especially in our country, the problems of needy families and orphaned children have taken a frightening form that could lead to the ruin of our whole society.",
  "In such circumstances, supporting these children, educating and raising them, and giving them a better future is a responsibility we all share.",
];

const objectives: Content["objectives"] = [
  { text: "Education and upbringing of the children of martyrs, orphans and needy children.", icon: "cap" },
  { text: "Sponsorship and care of orphans and the poor.", icon: "hands" },
  { text: "Spreading the teachings of the Holy Quran and the Ahl al-Bayt (AS).", icon: "book" },
  { text: "Free medicines for deserving people.", icon: "medical" },
  { text: "Educational services through a free education system.", icon: "school" },
  { text: "Providing books, notebooks and uniforms to orphaned and needy children.", icon: "bag" },
  { text: "Providing rations and daily necessities to the families of martyrs.", icon: "box" },
  { text: "Special classes at the institution for religious education and Quran Tajweed.", icon: "moon" },
  { text: "Educating children at least up to Matric and FA / FSc.", icon: "chart" },
];

// Quran aur hadith Arabic mein hi rehte hain, saath angrezi tarjuma
const messages: Content["messages"] = {
  patron: {
    title: "Message from the Chief Patron",
    role: "Chief Patron",
    name: "Hujjat al-Islam Sheikh Muhammad Hussain Muballighi",
    image: "/images/patron.jpg",
    paragraphs: [
      "On behalf of Baqiyatullah Welfare Foundation Islamabad, we are deeply grateful to all our sincere supporters, generous donors and charitable believers, men and women, who have joined this good work with trust, love and generosity. Every donation you give is a precious trust for us and a new ray of hope for the orphaned children whose better future we are working for.",
      "Your support is helping to meet these children's needs for education, religious and moral upbringing, accommodation, food and other basics. Your generosity has played an important part in bringing smiles to these innocent faces and turning their dreams into reality. The Holy Prophet Muhammad Mustafa ﷺ said: «أَنَا وَكَافِلُ الْيَتِيمِ فِي الْجَنَّةِ هَكَذَا» Translation: \"I and the one who sponsors an orphan will be in Paradise like this.\" (Sahih al-Bukhari)",
      "This great glad tiding encourages us to see the sponsorship, education and upbringing of orphaned children as our religious and human duty. We respectfully request all our supporters to continue their patronage and support for this sacred mission, because money spent on a child's education and upbringing is truly an investment in building a better society.",
      "Remember: your support today can brighten an orphan's tomorrow. The education you provide can give them a dignified life, and your love can lift them out of a sense of deprivation and give them self-confidence. May Allah the Almighty accept your donations, charity and services, bless your sustenance and life, and grant you a great reward in this world and the Hereafter.",
    ],
  },
  director: {
    title: "Message from the Director General",
    role: "Director General",
    name: "Hujjat al-Islam Sheikh Anwar Noori",
    image: "/images/director.jpg",
    paragraphs: [
      "All praise is for Allah, Lord of the worlds! By the grace of Allah the Almighty, the teachings of Muhammad and the Family of Muhammad (peace be upon them), and the support of charitable believers, Baqiyatullah Welfare Foundation is moving forward on its sacred mission of serving humanity. The main purpose of our institution is to sponsor orphaned and deserving children, educate and raise them, give them religious and moral guidance, and provide them with a safe, dignified and bright future, so that they can become responsible and useful members of society.",
      "In the Holy Quran, Allah the Almighty says: وَأَمَّا الْيَتِيمَ فَلَا تَقْهَرْ (Surah Ad-Duha, verse 9), meaning: \"So as for the orphan, do not oppress him.\" In another place He says: وَيَسْأَلُونَكَ عَنِ الْيَتَامَىٰ ۖ قُلْ إِصْلَاحٌ لَّهُمْ خَيْرٌ (Surah Al-Baqarah, verse 220), meaning: \"And they ask you about orphans. Say, 'Improvement for them is best.'\" Likewise, the Holy Prophet Muhammad Mustafa ﷺ said: أَنَا وَكَافِلُ الْيَتِيمِ فِي الْجَنَّةِ هَكَذَا (Sahih al-Bukhari, Hadith 6005), meaning: \"I and the one who sponsors an orphan will be in Paradise like this.\" These teachings remind us how important it is to look after orphans with kindness and give them the best upbringing.",
      "Dear believers! Baqiyatullah Welfare Foundation is not just an institution; it is an effort to bring hope, education and a bright future to orphaned and deserving children. We request all charitable, generous and compassionate people to stand with us in this sacred mission. Your financial support, Zakat, Sadaqat, donations and other services can bring positive change to these children's lives. Zakat funds will be used only for their Shariah-approved purposes and in line with the relevant Shariah conditions.",
      "We pray to Allah that He accepts this humble effort of ours, blesses the sustenance and lives of all our supporters and donors, and grants us the ability to serve humanity while following the way of Muhammad and the Family of Muhammad (peace be upon them). May the Lord of the worlds, for the sake of Muhammad and the Family of Muhammad (peace be upon them), count us among the true awaiters and servants of the Imam of the Age (may Allah hasten his reappearance). With respect and peace.",
    ],
  },
};

const quotes: Content["quotes"] = [
  {
    title: "Message from the Leader",
    text: "Students are the precious wealth of any nation and the hope for a bright future. They should give their full attention to gaining knowledge, building their morals and character, and developing their abilities, so that they can play their part in shaping an aware, capable and responsible society.",
    by: "Martyr Grand Ayatollah Sayyid Ali Khamenei",
    image: "/images/rehbar.jpg",
  },
  {
    title: "Message from the Quaid",
    text: "Education is the greatest need of your life. Increase your knowledge, strengthen your character and make discipline a part of your life. You are the future of Pakistan and the hope of the nation.",
    by: "Quaid-e-Azam Muhammad Ali Jinnah",
    image: "/images/quaid.jpg",
  },
];

// Teaching and administrative staff
const team: Content["team"] = [
  { role: "Chief Patron", name: "Hujjat al-Islam Sheikh Muhammad Hussain Muballighi", degree: "", image: "/images/patron.jpg" },
  { role: "Director General", name: "Hujjat al-Islam Sheikh Anwar Noori", degree: "", image: "/images/director.jpg" },
  { role: "Management Director", name: "Muhammad Saqlain", degree: "BS PA&G", image: "/images/staff-saqlain.jpg" },
  { role: "Academic Director", name: "Syed Mehdi Shah", degree: "BS Physics", image: "/images/staff-mehdi.jpg" },
  { role: "Religious Teacher", name: "Sheikh Muhammad Hannan", degree: "BA Islamic", image: "/images/staff-hannan.jpg" },
  { role: "Teacher", name: "Rozi Khan", degree: "BS Math", image: "/images/staff-rozi.jpg" },
  { role: "Driver", name: "Ali Haider", degree: "", image: "/images/staff-ali.jpg" },
  { role: "Cook", name: "Nisar Ali", degree: "", image: "/images/staff-nisar.jpg" },
];

// Hostel system: co-curricular activities
const hostelActivities: Content["hostelActivities"] = [
  "Congregational prayers",
  "Tuition preparation",
  "Dua-e-Ahd and prayers of repentance",
  "Lessons in ethics",
  "Group discussion and study",
  "Weekly cleaning drive",
  "Joint meetings of students and teachers",
  "Daily and weekly tests",
];

const facilities: Content["facilities"] = [
  "Hostel facility",
  "Quality education, exemplary upbringing",
  "First aid facilities",
  "Friendly, brotherly environment",
  "Daily and weekly tests",
  "Water filtration plant",
];

const features: Content["features"] = [
  "24-hour supervision",
  "Organized timetable",
  "Individual attention",
  "A home away from home",
  "Creative and research activities",
];

const admission: Content["admission"] = {
  steps: ["Written test", "Interview", "Training workshop"],
  // Kaghazi form (PDF) ke "Compulsory Documents" wali fehrist
  requiredDocuments: [
    "Mark sheet of the last class",
    "4 recent passport size photos",
    "School leaving certificate",
    "Student's CNIC / B-Form",
    "Father's death certificate (if applicable)",
    "Guardian's CNIC",
  ],
};

const studyVisitsText: Content["studyVisitsText"] =
  "The institution makes special arrangements for study visits to support students' academic and practical learning. These visits give students the chance to add practical observation and experience to what they learn from books. Students are taken to historical sites, science centers, educational institutions and other important places. The aim is to broaden their knowledge and build curiosity and a spirit of inquiry. This strengthens their observation skills, self-confidence and social awareness. We believe in connecting education to practical life instead of keeping it within the classroom.";

// Activities and programs (activities page + home page)
// badge = "": unwan khud angrezi hai, is liye upar wala chhota label nahi chahiye
const programs: Content["programs"] = [
  {
    id: "study-visits",
    title: "Study Visits",
    badge: "",
    text: "Visits to historical sites, science centers and educational institutions, so that students can connect book knowledge with practical observation.",
    images: ["/images/visit1.jpg", "/images/trip-lion.jpg", "/images/trip-group.jpg", "/images/visit5.jpg"],
  },
  {
    id: "study-tour",
    title: "Study Tour",
    badge: "",
    text: "Recreational and educational trips for students, with games, group activities and shared meals.",
    images: ["/images/tour1.jpg", "/images/tour3.jpg", "/images/tour2.jpg", "/images/tour4.jpg"],
  },
  {
    id: "medical",
    title: "Medical Team Inspection",
    badge: "",
    text: "Regular medical check-ups for students and first aid facilities, so that every child can stay healthy and continue their education.",
    images: ["/images/medical1.jpg", "/images/medical2.jpg", "/images/medical3.jpg"],
  },
  {
    id: "shaban",
    title: "Jashn-e-Anwar-e-Shaban",
    badge: "",
    text: "An annual celebration at the institution for the blessed birth anniversaries of the month of Sha'ban, attended by students and honored guests.",
    images: ["/images/shaban1.jpg", "/images/shaban2.jpg", "/images/shaban3.jpg"],
  },
  {
    id: "iftar",
    title: "Ramadan Iftar Program",
    badge: "",
    text: "Community iftar in the month of Ramadan for students, local residents and people in need.",
    images: ["/images/iftar2.jpg", "/images/iftar1.jpg", "/images/iftar3.jpg"],
  },
  {
    id: "quds",
    title: "Al-Quds Day",
    badge: "",
    text: "Students take part in the Al-Quds Day program to show solidarity with the oppressed people of Palestine.",
    images: ["/images/quds1.jpg", "/images/quds2.jpg"],
  },
  {
    id: "muharram",
    title: "Muharram & Ayyam-e-Fatimiyya",
    badge: "",
    text: "Every year, majalis are held during the first ten days of Muharram and the Ayyam-e-Fatimiyya, giving students religious and moral training.",
    images: ["/images/muharram1.jpg", "/images/muharram2.jpg", "/images/muharram3.jpg"],
  },
];

const achievement: Content["achievement"] = {
  title: "Opening of the New Building",
  text: "With the support of generous donors, the institution's new building was completed and inaugurated in the presence of religious scholars and local dignitaries. The new building has classrooms, a hostel and better facilities for students.",
  images: ["/images/opening.jpg", "/images/opening-speech.jpg", "/images/opening-guests.jpg", "/images/opening-guests2.jpg"],
  construction: ["/images/build1.jpg", "/images/build2.jpg", "/images/build3.jpg", "/images/build4.jpg"],
};

const futurePlans: Content["futurePlans"] = [
  { title: "Solar System", badge: "", text: "Installing a solar system at the institution to cut electricity costs and keep power running without interruption.", image: "/images/future-solar.jpg" },
  { title: "Establishing a College", badge: "", text: "Our own college, to take students through FA / FSc and on to higher education.", image: "/images/future-college.jpg" },
  { title: "Building Extension", badge: "", text: "Extending the classrooms and hostel so that we can admit more children.", image: "/images/future-building.jpg" },
];

// Finance department: types of donation
const donationIntro: Content["donationIntro"] =
  "As this institution runs on a self-help basis, its financial needs are met through the following sources:";

// "value" database mein jati hai: isay NA badlein (ur.ts mein bhi bilkul yahi hai).
const donationTypes: Content["donationTypes"] = [
  { value: "Public Donation", label: "Public Donation", sub: "", image: "/images/visitor5.jpg" },
  { value: "Monthly Membership", label: "Monthly Membership", sub: "", image: "/images/group-hall.jpg" },
  { value: "Khums", label: "Khums", sub: "", image: "/images/muharram2.jpg" },
  { value: "Sadaqat & Donations", label: "Sadaqat & Donations", sub: "", image: "/images/iftar1.jpg" },
  { value: "Monthly Student Fee", label: "Monthly Student Fee", sub: "", image: "/images/class-rows.jpg" },
  { value: "Sponsorship", label: "Sponsorship (supporting an orphan)", sub: "", image: "/images/uniform-group.jpg" },
  { value: "Zakat", label: "Zakat", sub: "", image: "/images/hostel-meal2.jpg" },
  { value: "Nadhr (Vows)", label: "Nadhr (Vows)", sub: "", image: "/images/shaban3.jpg" },
  { value: "Kaffarah", label: "Kaffarah", sub: "", image: "/images/iftar2.jpg" },
  { value: "Radd al-Mazalim", label: "Radd al-Mazalim", sub: "", image: "/images/medical1.jpg" },
  { value: "Other Religious Contributions", label: "Other Religious Contributions", sub: "", image: "/images/hostel-study.jpg" },
];

const galleryAlbums: Content["galleryAlbums"] = [
  { id: "campus", title: "Campus & Hostel", images: ["hostel-corridor", "hostel-room", "class-rows", "hostel-study", "hostel-meal", "class-lecture", "assembly"] },
  { id: "admission", title: "Admission Test", images: ["admission-test1", "admission-test2", "assembly"] },
  { id: "trips", title: "Study Visits & Tours", images: ["tour1", "tour2", "tour3", "tour4", "visit1", "visit2", "visit3", "visit4", "visit5", "trip-lion", "trip-group", "trip-hall", "cave-trip"] },
  { id: "events", title: "Programs", images: ["shaban1", "shaban2", "shaban3", "iftar1", "iftar2", "iftar3", "quds1", "quds2", "muharram1", "muharram2", "muharram3"] },
  { id: "medical", title: "Medical", images: ["medical1", "medical2", "medical3"] },
  { id: "building", title: "New Building", images: ["opening", "opening-speech", "opening-guests", "opening-guests2", "build1", "build2", "build3", "build4"] },
  { id: "visitors", title: "Visitors", images: ["visitor1", "visitor2", "visitor3", "visitor4", "visitor5", "visitor6", "group-hall", "uniform-group"] },
];

const faqs: Content["faqs"] = [
  {
    q: "Which children are admitted to the institution?",
    a: "Children of martyrs, orphans and needy children are given priority. Admission follows a written test, an interview and a training workshop.",
  },
  {
    q: "Is accommodation available for the children?",
    a: "Yes. The institution has a hostel with 24-hour supervision, an organized timetable, meals and first aid.",
  },
  {
    q: "Can Zakat and Khums be given to the institution?",
    a: "Yes. Zakat funds are used only for their Shariah-approved purposes and in line with the relevant Shariah conditions. Please mention the type of donation when you send it.",
  },
  {
    q: "How can I sponsor an orphan?",
    a: "Fill in the form on the Donate page and choose \"Sponsorship\". Our team will contact you to arrange the details.",
  },
  {
    q: "What should I do after sending a donation?",
    a: "After sending the money, fill in the donation form or send a photo of the receipt on WhatsApp, so that we can record your donation and let you know.",
  },
];

// =====================================================================
//  HADITH (home page par bara quote). "arabic" dono zabanon mein ek jaisa.
// =====================================================================
const hadith: Content["hadith"] = {
  arabic: "أَنَا وَكَافِلُ الْيَتِيمِ فِي الْجَنَّةِ هَكَذَا",
  translation: "I and the one who sponsors an orphan will be in Paradise like this.",
  source: "Sahih al-Bukhari, Hadith 6005",
};

// =====================================================================
//  CHHOTE BUTTON AUR LABELS (poori website mein)
// =====================================================================
const labels: Content["labels"] = {
  donate: "Donate",
  readMore: "Read More",
  skipLink: "Skip to content",
  menu: "Menu",
  phone: "Phone",
  logoAlt: "BWF logo",
  registered: "Registered Institution",
  registrationNo: "Registration No.",
  whatsappContact: "Contact on WhatsApp",
  copy: "Copy",
  copied: "Copied ✓",
  // Zaban badalne ka button: angrezi safhe par "اردو" likha aata hai
  switchTo: "اردو",
  switchToHint: "View this page in Urdu",
};

// Atiye ki dawat: 4 safhon ke aakhir ke qareeb, aur "title" mobile ki neeche wali patti mein bhi
const donateCta: Content["donateCta"] = {
  title: "Sponsor an orphan's education",
  text: "Your donation supports a child's education, food and accommodation.",
};

const footer: Content["footer"] = {
  ctaTitle: "Would you like to give an orphan a bright future?",
  ctaHighlight: "bright future",
  ctaButton: "Sponsor a Child",
  ctaHref: "/donate#form",
  linksTitle: "Pages",
  contactTitle: "Contact",
  bankTitle: "For Donations",
  facebookLabel: "Facebook",
  copyright: `© ${site.name}, ${site.city}`,
};

// Pehli dafa aane wale ko angrezi safhe ke neeche ye chhoti patti dikhti hai
const banner: Content["banner"] = {
  question: "Would you like to view this site in Urdu?",
  questionUrdu: "کیا آپ یہ ویب سائٹ اردو میں دیکھنا چاہتے ہیں؟",
  urduButton: "اردو میں دیکھیں",
  englishButton: "Continue in English",
  close: "Close",
};

// =====================================================================
//  FORMS KI LIKHAI (labels, buttons, paighamat)
//  "value" wali cheezein database mein jati hain: unhein NA badlein.
// =====================================================================
const forms: Content["forms"] = {
  select: "Select",
  sending: "Sending...",
  demoNote: "(Demo mode: the database is not connected yet, so this data was not saved)",
  admission: {
    // Zaroori khane ka * form khud lagata hai: yahan na likhein
    studentInfo: "Student Information",
    studentName: "Full Name",
    fatherName: "Father's Name",
    dateOfBirth: "Date of Birth",
    nationality: "Nationality",
    nationalityDefault: "Pakistani",
    bForm: "B-Form Number",
    gender: "Gender",
    religion: "Religion",
    fatherCnic: "Father's CNIC Number",
    fatherCnicHelp: "13 digits. If your father is not alive, you can leave this empty.",
    // Values angrezi mein database mein jati hain. NA badlein.
    genderOptions: [
      { value: "Male", label: "Male" },
      { value: "Female", label: "Female" },
    ],
    parentsInfo: "Parents",
    fatherAlive: "Is your father alive?",
    // Yes = pehle se maujood "hayat" wali value, No = "wafat" wali. Values NA badlein.
    fatherAliveOptions: [
      { value: "حیات (نادار / مستحق)", label: "Yes" },
      { value: "وفات پا چکے", label: "No" },
    ],
    motherAlive: "Is your mother alive?",
    // Values angrezi mein database mein jati hain. NA badlein.
    motherAliveOptions: [
      { value: "Alive", label: "Yes" },
      { value: "Deceased", label: "No" },
    ],
    fatherDeath: "Date of Father's Death",
    motherDeath: "Date of Mother's Death",
    educationInfo: "Education",
    // Sirf admin panel mein purani darkhwastein dikhane ke liye
    fatherStatusOptions: [
      { value: "شہید", label: "Martyred (Shaheed)" },
      { value: "وفات پا چکے", label: "Deceased" },
      { value: "حیات (نادار / مستحق)", label: "Living (needy / deserving)" },
    ],
    applyingClass: "Class Applying For",
    lastClass: "Last Class Passed",
    previousSchool: "Previous School Name",
    testCentre: "Entry Test Centre",
    guardianInfo: "Guardian and Contact",
    guardianName: "Guardian's Name",
    guardianHelp: "Required if the father is not alive. If he is alive and is the guardian himself, leave the guardian's name, relationship and CNIC empty.",
    guardianRelation: "Relationship with Student",
    guardianCnic: "Guardian's CNIC Number",
    contactNumber: "Contact Number",
    whatsappNumber: "WhatsApp Number",
    sameAsContact: "Same as contact number",
    address: "Home Address",
    paymentInfo: "Registration Fee",
    feeLabel: "Fee to pay",
    paymentText: "Send the fee to either account below, then upload the receipt in the next part.",
    transactionId: "Transaction ID",
    uploadsInfo: "Upload Documents",
    uploadsText: "One file for each, up to 10 MB. You can take a clear photo with your phone.",
    receipt: "Payment Receipt",
    deathCertificate: "Father's Death Certificate",
    deathCertificateNote: "If your father is not alive, choose 'No' in the Parents section to upload his death certificate.",
    photo: "Passport Size Photo",
    guardianCnicFile: "Parent or Caretaker CNIC",
    optional: "optional",
    fileTypes: "JPG, PNG or PDF",
    photoTypes: "JPG or PNG only",
    chooseFile: "Choose file",
    removeFile: "Remove",
    preparing: "Preparing file...",
    uploading: "Uploading",
    uploaded: "Uploaded",
    declarationInfo: "Declaration",
    declaration: "I declare that all the information in this form is correct to the best of my knowledge. My application may be cancelled if the information is false.",
    bringNote: "Note: On the day of the entry test, please bring your printed and signed form and your documents to the test centre you selected. Children's information is kept completely confidential.",
    errors: {
      required: "Please fill this in.",
      choose: "Please choose one.",
      date: "Please enter a correct date of birth.",
      bForm: "The B-Form number must have 13 digits.",
      cnic: "The CNIC number must have 13 digits.",
      deathDate: "Please enter a correct date. It cannot be in the future.",
      phone: "Please enter a correct phone number, for example 0300 1234567.",
      fileMissing: "Please upload this file.",
      fileType: "Only JPG, PNG or PDF files can be uploaded.",
      photoType: "Only JPG or PNG photos can be uploaded.",
      fileSize: "This file is too large. The limit is 10 MB.",
      upload: "This file could not be uploaded. Please check your internet and try again.",
      declaration: "Please tick this box to continue.",
    },
    closedNow: "Admissions have just closed, so this application was not sent. Your answers are still on this page. Please contact our office before you leave it.",
    choiceGone: "The class or test centre you chose is no longer available. Please choose again. Your other answers are still here.",
    checkFields: "Please correct the marked answers above.",
    uploadFailed: "Some files could not be uploaded, so your application has not been sent yet. Your answers are still here. Please try again.",
    error: "Sorry, the form could not be sent. Please try again or contact us by phone.",
    submit: "Submit Application",
    successTitle: "Your application has been received",
    successText: "Here is your tracking number. Please keep it safe:",
    successCentre: "Your entry test centre:",
    successBring: "Our team will contact you with the date of the entry test. On that day, come to this centre and bring the signed form and your documents.",
  },
  // Form bhejne ke baad "Print" aur chhapa hua form (components/AdmissionPrint.tsx).
  // Tarteeb public/forms/admission-form.pdf wali hai. Halaf nama (affidavit) shared.ts mein hai.
  admissionPrint: {
    button: "Print Your Admission Form",
    instruction: "Print this form, sign it, and bring it with your documents on the entry test day.",
    pdfHelp: "No printer? In the print window, choose \"Save as PDF\" and print the file later.",
    warning: "Print or save the form now. After you leave this page, it cannot be printed again.",
    blocked: "If nothing happens when you press the button (for example inside WhatsApp or Facebook), contact our office with your tracking number and we can print the form for you.",
    place: "(Registered) Sihala, Islamabad",
    title: "Admission Form",
    tracking: "Tracking Number",
    submitted: "Submitted on",
    photoBox: "Passport Size Picture",
    student: "Student Information",
    fullName: "Full Name",
    fatherName: "Father's Name",
    fatherCnic: "Father's CNIC",
    gender: "Gender",
    birth: "Date of Birth",
    religion: "Religion",
    nationality: "Nationality",
    bForm: "B-Form / Registration No",
    orphan: "Student Orphan Status Details",
    father: "Father",
    mother: "Mother",
    alive: "Alive",
    deceased: "Deceased",
    fatherDeath: "Date of Father's Death (if applicable)",
    motherDeath: "Date of Mother's Death (if applicable)",
    supporting: "Supporting Documents Attached",
    yes: "Yes",
    no: "No",
    academic: "Academic Information",
    applyingClass: "Class for Admission",
    previousSchool: "Previous School (if any)",
    lastClass: "Last Class Passed",
    guardian: "Guardian / Caretaker Information",
    guardianName: "Name of Guardian",
    relation: "Relationship with Student",
    relationFather: "Father",
    cnic: "CNIC No",
    phone: "Contact Number",
    address: "Residential Address",
    test: "Entry Test and Fee",
    centre: "Entry Test Centre",
    testDate: "Entry Test Date",
    whatsapp: "WhatsApp Number",
    fee: "Registration Fee",
    transaction: "Transaction ID",
    uploaded: "Documents uploaded online",
    declared: "Online declaration accepted",
    office: "For Office Use Only",
    admissionNo: "Admission No",
    classAssigned: "Class Assigned",
    admissionDate: "Date of Admission",
    remarks: "Remarks",
    signature: "Authorized Signature",
    schoolStamp: "School Stamp",
    documents: "Compulsory Documents",
    copy: "Student Copy",
    studentName: "Student Name",
    copyClass: "Class",
    regNo: "Reg No",
    date: "Date",
    stamp: "Stamp",
  },
  donation: {
    name: "Your Name *",
    phone: "Phone / WhatsApp *",
    email: "Email",
    city: "City / Country",
    type: "Donation Type *",
    amount: "Amount (Rupees)",
    method: "Method",
    methods: [
      { value: "Bank", label: "Bank Transfer" },
      { value: "Easypaisa", label: "Easypaisa" },
      { value: "JazzCash", label: "JazzCash" },
      { value: "Cash", label: "Cash (at the office)" },
      { value: "Pledge", label: "Not sent yet, please contact me" },
    ],
    reference: "Transaction ID (if any)",
    message: "Message",
    messagePlaceholder: "e.g. I would like to sponsor an orphan every month",
    error: "Sorry, the form could not be sent. Please contact us on WhatsApp.",
    submit: "Send Details",
    successTitle: "JazakAllah Khair",
    successText: "We have received your details. Our team will contact you after verification.",
  },
  contact: {
    name: "Name *",
    phone: "Phone",
    email: "Email",
    kind: "Message Type",
    kinds: [
      { value: "سوال", label: "Question" },
      { value: "شکایت", label: "Complaint" },
      { value: "تجویز", label: "Suggestion" },
      { value: "رضاکار بننا چاہتا ہوں", label: "I want to volunteer" },
    ],
    message: "Message *",
    error: "Sorry, your message could not be sent. Please contact us by phone.",
    submit: "Send Message",
    successTitle: "Thank you! We have received your message",
    successText: "We will contact you soon.",
  },
};

// =====================================================================
//  HAR SAFHE (page) KE UNWAN, CHHOTE JUMLE AUR TASVEEREIN
//  highlight = unwan ka wo hissa jo rangeen dikhega (unwan mein hubahu,
//              chhote bare huroof samet, hona chahiye)
//  badge = "" jahan wo unwan jaisa hi hota (do dafa ek hi lafz na dikhe)
// =====================================================================

const homePage: Content["homePage"] = {
  hero: {
    // Bara unwan site.tagline hai ("A Shining Beacon of Education and Training")
    highlight: "Shining Beacon",
    text: "An institution for the sponsorship, quality education, boarding and religious and moral upbringing of the children of martyrs, orphans and needy children.",
    applyButton: "Apply for Admission",
    photos: [
      { src: "/images/hostel-meal.jpg", alt: "Students sharing a meal" },
      { src: "/images/visit5.jpg", alt: "Students" },
      { src: "/images/tour1.jpg", alt: "Study tour" },
    ],
    teamCard: "Our Team",
    careCard: { value: "24/7", label: "Care & boarding" },
    tourCard: { label: "Study Tour", title: "Students' study visits and tours", place: "Islamabad and surrounding areas" },
  },
  welcome: {
    badge: "Welcome to BWF",
    title: "Welcome to Baqiyatullah Welfare Foundation",
    highlight: "Welcome",
    image: "/images/uniform-group.jpg",
    imageAlt: "Students of the institution",
  },
  mission: { badge: "Our Mission", title: "Mission, Aims and Objectives", highlight: "Mission" },
  activities: { badge: "Activities & News", title: "Highlights of Our Activities", highlight: "Activities", button: "All Activities" },
  hostel: {
    badge: "Boarding & Facilities",
    title: "Hostel and Facilities",
    highlight: "Facilities",
    text: "A home away from home: accommodation, meals, 24-hour supervision and an organized timetable, along with quality education and exemplary upbringing.",
    button: "See the Hostel System",
    images: ["/images/hostel-study.jpg", "/images/hostel-corridor.jpg", "/images/class-rows.jpg", "/images/medical1.jpg"],
  },
  sponsorship: {
    badge: "Sponsorship",
    title: "Become Part of the Sponsorship Mission",
    highlight: "Sponsorship",
    text: "Your support today can brighten an orphan's tomorrow.",
    cards: [
      {
        title: "New Building and Future Plans",
        text: futurePlans.map((f) => f.title).join(", "), // mustaqbil ke mansubon ke naam khud yahan aa jate hain
        image: achievement.images[0],
        href: "/activities#future",
      },
      {
        title: "Sponsor a Child",
        text: "Share in the responsibility for a child's education, accommodation, food and upbringing.",
        image: "/images/class-lecture.jpg",
        href: "/donate#form",
      },
    ],
  },
};

const aboutPage: Content["aboutPage"] = {
  metaTitle: "About Us",
  hero: { title: "About Us", highlight: "", badge: "", text: site.tagline, image: "/images/opening-guests.jpg" },
  intro: { badge: "", title: "Introduction", image: "/images/group-hall.jpg" },
  bismillah: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
  objectives: { badge: "Mission & Objectives", title: "Mission, Aims and Objectives", highlight: "Mission", image: "/images/opening-speech.jpg" },
  team: { badge: "Our Team", title: "Teaching and Administrative Staff", highlight: "Staff" },
};

const hostelPage: Content["hostelPage"] = {
  metaTitle: "Education & Hostel",
  hero: {
    title: "Education & Hostel",
    highlight: "Hostel",
    badge: "Education & Boarding",
    text: "For students living in the hostel, co-curricular activities alongside their studies, so that both knowledge and character can grow.",
    image: "/images/hostel-corridor.jpg",
  },
  system: {
    badge: "",
    title: "Hostel System",
    highlight: "",
    text: "Daily co-curricular activities for students living in the hostel:",
    images: ["/images/hostel-study.jpg", "/images/hostel-meal.jpg", "/images/hostel-room.jpg"],
  },
  facilities: {
    badge: "Facilities & Features",
    title: "Special Facilities",
    highlight: "Facilities",
    facilitiesTitle: "Facilities",
    featuresTitle: "Features",
    images: ["/images/class-rows.jpg", "/images/class-lecture.jpg", "/images/hall-empty.jpg", "/images/build4.jpg"],
  },
  medical: {
    badge: "Medical Team Inspection",
    title: "Medical",
    highlight: "",
    text: "Students at the institution have regular medical check-ups, and first aid is available at all times. Providing free medicines to deserving people is also one of our aims.",
    button: "See the Admission Policy",
    images: ["/images/medical1.jpg", "/images/medical2.jpg", "/images/medical3.jpg"],
  },
};

const activitiesPage: Content["activitiesPage"] = {
  metaTitle: "Activities",
  hero: {
    title: "Activities and Programs",
    highlight: "Programs",
    badge: "Activities & Projects",
    text: "We believe in connecting education to practical life instead of keeping it within the classroom.",
    image: "/images/tour1.jpg",
  },
  achievementsLink: "Achievements",
  futureLink: "Future Plans",
  achievements: { badge: "Our Achievements", highlight: "New Building", constructionTitle: "The Construction Journey" },
  future: {
    badge: "Future Goals & Objectives",
    title: "Future Plans",
    highlight: "Future",
    text: "These plans can only be completed with your support.",
    button: "Contribute to These Plans",
  },
  visitors: {
    badge: "Visitors",
    title: "Honored Guests",
    highlight: "Guests",
    text: "Religious scholars, local dignitaries and honored guests who have visited the institution.",
    images: ["/images/visitor1.jpg", "/images/visitor2.jpg", "/images/visitor3.jpg", "/images/visitor4.jpg", "/images/visitor5.jpg", "/images/visitor6.jpg"],
  },
};

const galleryPage: Content["galleryPage"] = {
  metaTitle: "Gallery",
  hero: {
    title: "Photo Gallery",
    highlight: "Gallery",
    badge: "",
    text: "Glimpses of the institution's activities, programs and memorable moments.",
    image: "/images/visitor1.jpg",
  },
  allPhotos: "All Photos",
  close: "Close",
  previous: "Previous photo",
  next: "Next photo",
};

const admissionPage: Content["admissionPage"] = {
  metaTitle: "Admission",
  hero: {
    title: "Admission Policy and Online Application",
    highlight: "Online Application",
    badge: "Admissions",
    text: "Admission is for children of martyrs, orphans and needy children. You can apply online when admissions are open.",
    image: "/images/admission-test2.jpg",
  },
  info: {
    title: "Important Information",
    items: [
      "Applicants must appear at their selected entry test centre.",
      "Orphan and talented students may receive free education if they qualify on merit in the entry test and interview.",
      "Supporting documents and the payment receipt must be uploaded where applicable.",
      "Incorrect information may lead to rejection of the application.",
    ],
  },
  // Dakhla khula / band ka dabba. Asal notice aur tareekhein: admin panel > Admission settings
  status: {
    openTitle: "Admissions are open",
    closedTitle: "Admissions are closed",
    openDefault: "You can apply online using the form on this page.",
    closedDefault: "We are not accepting applications at the moment. Please check this page again later.",
    opens: "Admissions open on",
    closes: "Last date to apply",
    classes: "Classes",
    centres: "Entry test centres",
    fee: "Registration fee",
    testDate: "Entry test date",
    pakistanTime: "Pakistan time",
    contactTitle: "Questions? Contact us",
    applyButton: "Apply online",
    detailsButton: "See admission details",
  },
  process: {
    badge: "Admission Process",
    title: "Admission Procedure",
    highlight: "Procedure",
    documentsTitle: "Documents Required for Admission",
    images: ["/images/admission-test1.jpg", "/images/admission-test2.jpg", "/images/assembly.jpg"],
  },
  form: {
    badge: "Online Application",
    title: "Online Admission Form",
    highlight: "Admission Form",
    text: "When you submit the form, you will get a tracking number. You can use this number to check the status of your application by phone.",
  },
};

const donatePage: Content["donatePage"] = {
  metaTitle: "Donate",
  hero: {
    title: "Donate and Brighten Someone's Tomorrow",
    highlight: "Brighten Someone's Tomorrow",
    badge: "Donate",
    text: "Money spent on a child's education and upbringing is truly an investment in building a better society.",
    image: "/images/iftar2.jpg",
  },
  channels: {
    badge: "How to Donate",
    title: "Ways to Send Your Donation",
    highlight: "Ways",
    text: "Send money through any of the options below, then fill in the form or send us the receipt on WhatsApp.",
    bankLabel: "Bank Account",
    bankFields: { title: "Account Title", account: "Account No", iban: "IBAN", branch: "Branch Code" },
    whatsappButton: "Send Receipt on WhatsApp",
    whatsappMessage: "Assalamu Alaikum, I have sent a donation. Here is the receipt.",
  },
  categories: {
    badge: "Donation Categories",
    title: "Finance Department",
    highlight: "Finance",
    note: "Zakat funds will be used only for their Shariah-approved purposes and in line with the relevant Shariah conditions. Please mention the type of donation when you send it.",
  },
  form: {
    badge: "Donation & Sponsorship Form",
    title: "Donation / Sponsorship Form",
    highlight: "Sponsorship",
    text: "Fill in this form after sending money, or to sponsor a child. Our team will verify it and contact you.",
  },
};

const contactPage: Content["contactPage"] = {
  metaTitle: "Contact",
  hero: {
    title: "Contact Us",
    highlight: "Contact",
    badge: "",
    text: "A question, complaint or suggestion? We are here to listen.",
    image: "/images/hall-empty.jpg",
  },
  cards: { address: "Address", phone: "Phone", email: "Email", facebook: "Facebook" },
  whatsappButton: "Chat on WhatsApp",
  form: { badge: "Contact & Feedback Form", title: "Send a Message", highlight: "" },
  mapTitle: "Map",
  directionsButton: "Get Directions",
  faqs: { badge: "FAQs", title: "Frequently Asked Questions", highlight: "Questions" },
};

// HIGHLIGHTS: safhe ke neeche chalti hui khabron wali patti (admin panel > Highlights)
const ticker: Content["ticker"] = {
  enabled: "on",
  place: "home",
  speed: "normal",
  label: "Highlights",
  pause: "Pause highlights",
  play: "Play highlights",
  captions: [
    { text: "Rajab, Shaban and Ramadan are months of worship and a springtime for the heart.", link: "", start: "", end: "" },
    { text: "Give in the way of Allah and seek nearness to Him.", link: "/donate", start: "", end: "" },
  ],
  // Khud banne wali caption. [start] aur [end] ki jagah Admission settings ki tareekhein aati hain.
  admission: {
    enabled: "on",
    both: "Admissions are open from [start] to [end]. Apply now",
    startOnly: "Admissions are open from [start]. Apply now",
    endOnly: "Admissions are open until [end]. Apply now",
    noDates: "Admissions are open. Apply now",
  },
};

// GOOGLE (SEO): khali "" = safhe ka apna unwan aur jumla istemal hota hai.
// Aam taur par ye admin panel > SEO se bhara jata hai.
const seo: Content["seo"] = {
  home: { title: "", description: "" },
  about: { title: "", description: "" },
  hostel: { title: "", description: "" },
  activities: { title: "", description: "" },
  gallery: { title: "", description: "" },
  admission: { title: "", description: "" },
  donate: { title: "", description: "" },
  contact: { title: "", description: "" },
};

// Sab kuch ek jagah: website isi "en" ko parhti hai
export const en: Content = {
  site,
  nav,
  pillars,
  highlights,
  intro,
  objectives,
  messages,
  quotes,
  team,
  hostelActivities,
  facilities,
  features,
  admission,
  studyVisitsText,
  programs,
  achievement,
  futurePlans,
  donationIntro,
  donationTypes,
  bank,
  wallets,
  galleryAlbums,
  faqs,
  hadith,
  labels,
  donateCta,
  footer,
  banner,
  forms,
  homePage,
  aboutPage,
  hostelPage,
  activitiesPage,
  galleryPage,
  admissionPage,
  donatePage,
  contactPage,
  ticker,
  seo,
};
