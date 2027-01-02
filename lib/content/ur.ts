// =====================================================================
//  URDU WEBSITE KA SARA TEXT YAHAN HAI  (safhe: /ur/...)
//  Angrezi (English) text "lib/content/en.ts" mein hai. Dono files ki
//  shakal (keys) bilkul ek jaisi rehni chahiye: yahan koi nayi cheez
//  daalein to en.ts mein bhi daalein.
//  Phone, email aur bank numbers "lib/content/shared.ts" mein hain.
//  Tasveerein "public/images/" folder mein hain.
// =====================================================================

import { bank, contact, wallets } from "./shared";

const site = {
  name: "بقیۃ اللہ ویلفیئر فاؤنڈیشن",
  subtitle: "Baqiyatullah Welfare Foundation", // naam ke neeche chhoti likhai (header, footer)
  city: "اسلام آباد",
  tagline: "تعلیم و تربیت کا روشن مینار",
  taglineBadge: "تعلیم | تربیت | خدمتِ خلق", // home page ke unwan ke upar chhota pill
  aboutShort: "یتیم، شہداء اور نادار بچوں کی کفالت، تعلیم اور تربیت کا ادارہ۔", // footer mein
  // Google search mein website ke neeche dikhne wala jumla
  description: "بقیۃ اللہ ویلفیئر فاؤنڈیشن اسلام آباد: یتیم، شہداء اور نادار بچوں کی کفالت، تعلیم، ہاسٹل اور تربیت کا ادارہ۔",
  motto: "From Knowledge to Action, From Service to Satisfaction",
  address: "بقیۃ اللہ ویلفیئر فاؤنڈیشن، کہوٹہ روڈ، عظیم ٹاؤن، سہالہ، اسلام آباد",
  facebookName: "بقیۃ اللہ ایجوکیشن سسٹم یتیم خانہ اسلام آباد",
  ...contact, // phones, whatsapp, email, registration (shared.ts se)
};

const nav = [
  { href: "/", label: "ہوم" },
  { href: "/about", label: "ہمارے بارے میں" },
  { href: "/hostel", label: "تعلیم و ہاسٹل" },
  { href: "/activities", label: "سرگرمیاں" },
  { href: "/gallery", label: "گیلری" },
  { href: "/admission", label: "داخلہ" },
  { href: "/contact", label: "رابطہ" },
];

// title = bara lafz, sub = neeche chhota angrezi lafz
const pillars = [
  { title: "معیاری تعلیم", sub: "Quality Education", icon: "book" as const },
  { title: "کردار سازی", sub: "Character Building", icon: "hands" as const },
  { title: "خدمتِ خلق", sub: "Human Service", icon: "heart" as const },
  { title: "روشن مستقبل", sub: "Brighter Future", icon: "chart" as const },
];

const highlights = [
  { value: "24/7", label: "گھنٹے نگرانی اور رہائش" },
  { value: "میٹرک تا FSc", label: "تعلیم دلوانے کا ہدف" },
  { value: "تجویدِ قرآن", label: "دینی تعلیم کی خصوصی کلاسز" },
  { value: "2024", label: "باقاعدہ رجسٹرڈ ادارہ" },
];

const intro = [
  "ہمارا ملک پاکستان عرصۂ دراز سے مختلف مسائل و مشکلات کا شکار ہے۔ ایک طرف غربت، جہالت اور بے روزگاری نے لوگوں کا جینا دشوار کر دیا ہے، جبکہ دوسری طرف دہشت گردی، قتل و غارت اور بدامنی کے نتیجے میں ہزاروں خاندان اجڑ چکے ہیں اور لاکھوں افراد خصوصاً معصوم بچے یتیمی، محرومی اور بے سہارگی کی زندگی گزارنے پر مجبور ہیں۔",
  "یہ بچے تعلیم، صحت، تربیت اور بنیادی ضروریاتِ زندگی سے محروم ہو کر معاشرتی مسائل کا شکار بن جاتے ہیں۔ پوری دنیا خصوصاً ہمارے ملک میں نادار خاندانوں اور یتیم بچوں کے مسائل ایک خوفناک صورت اختیار کر چکے ہیں، جو ہمارے پورے معاشرے کی تباہی کا باعث بن سکتے ہیں۔",
  "ایسے حالات میں ان بچوں کی کفالت، تعلیم و تربیت اور بہتر مستقبل کی فراہمی ہم سب کی مشترکہ ذمہ داری ہے۔",
];

// Har maqsad ke saath ek chhota icon. Icons ke naam "components/ui.tsx" mein "icons" ke andar hain.
const objectives = [
  { text: "شہداء کے بچوں، یتیم اور نادار بچوں کی تعلیم و تربیت۔", icon: "cap" as const },
  { text: "ایتام و مساکین کی کفالت۔", icon: "hands" as const },
  { text: "تعلیماتِ قرآن و اہلِ بیتؑ کی نشر و اشاعت۔", icon: "book" as const },
  { text: "مستحق افراد کے لیے مفت ادویات کی فراہمی۔", icon: "medical" as const },
  { text: "فری ایجوکیشن سسٹم کے ذریعے تعلیمی خدمات۔", icon: "school" as const },
  { text: "یتیم و نادار بچوں کو کتابیں، کاپیاں اور یونیفارم فراہم کرنا۔", icon: "bag" as const },
  { text: "شہداء کے خاندانوں کو راشن اور ضروریاتِ زندگی کی اشیاء مہیا کرنا۔", icon: "box" as const },
  { text: "ادارے میں بچوں کی دینی تعلیم اور تجویدِ قرآن کی خصوصی کلاسز۔", icon: "moon" as const },
  { text: "بچوں کو کم از کم میٹرک اور ایف اے / ایف ایس سی تک تعلیم دلوانا۔", icon: "chart" as const },
];

// role = tasveer ke neeche chhota ohda (about page)
const messages = {
  patron: {
    title: "سرپرستِ اعلیٰ کا پیغام",
    role: "سرپرستِ اعلیٰ",
    name: "حجت الاسلام شیخ محمد حسین مبلغی",
    image: "/images/patron.jpg",
    paragraphs: [
      "بقیۃ اللہ ویلفیئر فاؤنڈیشن اسلام آباد کی جانب سے ہم اپنے تمام مخلص معاونین، مخیر حضرات اور اہلِ خیر مومنین و مومنات کے تہہِ دل سے شکر گزار ہیں، جنہوں نے ہمارے اس کارِ خیر میں اعتماد، محبت اور سخاوت کے ساتھ اپنا حصہ شامل کیا۔ آپ کا دیا ہوا ہر عطیہ ہمارے لیے ایک قیمتی امانت اور ان یتیم بچوں کے لیے امید کی ایک نئی کرن ہے، جن کے بہتر مستقبل کے لیے ہم کوشاں ہیں۔",
      "آپ کے تعاون سے ان بچوں کی تعلیم، دینی و اخلاقی تربیت، رہائش، خوراک اور دیگر بنیادی ضروریات پوری کرنے میں مدد مل رہی ہے۔ آپ کی سخاوت نے ان معصوم چہروں پر مسکراہٹیں بکھیرنے اور ان کے خوابوں کو حقیقت کا روپ دینے میں اہم کردار ادا کیا ہے۔ رسولِ اکرم حضرت محمد مصطفیٰ ﷺ کا ارشادِ گرامی ہے: «أَنَا وَكَافِلُ الْيَتِيمِ فِي الْجَنَّةِ هَكَذَا» ترجمہ: میں اور یتیم کی کفالت کرنے والا جنت میں اس طرح ساتھ ہوں گے۔ (صحیح بخاری)",
      "یہ عظیم بشارت ہمارے لیے اس بات کی ترغیب ہے کہ ہم یتیم بچوں کی کفالت، تعلیم اور تربیت کو اپنی دینی و انسانی ذمہ داری سمجھیں۔ ہم تمام معاونین سے مؤدبانہ گزارش کرتے ہیں کہ اس مقدس مشن میں اپنی سرپرستی اور تعاون کا سلسلہ جاری رکھیں، کیونکہ ایک بچے کی تعلیم و تربیت پر خرچ کیا گیا سرمایہ درحقیقت ایک بہتر معاشرے کی تعمیر میں سرمایہ کاری ہے۔",
      "یاد رکھیے! آپ کا آج کا تعاون کسی یتیم بچے کا کل روشن کر سکتا ہے۔ آپ کی دی ہوئی تعلیم اسے باوقار زندگی دے سکتی ہے اور آپ کی محبت اسے احساسِ محرومی سے نکال کر خود اعتمادی عطا کر سکتی ہے۔ اللہ تعالیٰ آپ کے عطیات، صدقات اور خدمات کو شرفِ قبولیت عطا فرمائے، آپ کے رزق و عمر میں برکت دے اور آپ کو دنیا و آخرت میں اجرِ عظیم سے نوازے۔",
    ],
  },
  director: {
    title: "مدیرِ اعلیٰ کا پیغام",
    role: "مدیرِ اعلیٰ",
    name: "حجت الاسلام شیخ انور نوری",
    image: "/images/director.jpg",
    paragraphs: [
      "الحمدللہ رب العالمین! اللہ تعالیٰ کے فضل و کرم، محمد و آلِ محمد علیہم السلام کی تعلیمات اور اہلِ خیر مومنین و مومنات کے تعاون سے بقیۃ اللہ ویلفیئر فاؤنڈیشن خدمتِ خلق کے مقدس مشن پر گامزن ہے۔ ہمارے ادارے کے قیام کا بنیادی مقصد یتیم اور مستحق بچوں کی کفالت، تعلیم و تربیت، دینی و اخلاقی رہنمائی اور انہیں ایک محفوظ، باوقار اور روشن مستقبل فراہم کرنا ہے، تاکہ وہ معاشرے کے ذمہ دار اور مفید افراد بن سکیں۔",
      "قرآن مجید میں اللہ تعالیٰ ارشاد فرماتا ہے: وَأَمَّا الْيَتِيمَ فَلَا تَقْهَرْ (سورۂ الضحیٰ، آیت 9) یعنی یتیم پر سختی نہ کرو۔ ایک اور مقام پر ارشاد ہے: وَيَسْأَلُونَكَ عَنِ الْيَتَامَىٰ ۖ قُلْ إِصْلَاحٌ لَّهُمْ خَيْرٌ (سورۂ بقرہ، آیت 220) یعنی یتیموں کے معاملات کی اصلاح کرنا بہتر ہے۔ اسی طرح رسولِ اکرم حضرت محمد مصطفیٰ ﷺ نے فرمایا: أَنَا وَكَافِلُ الْيَتِيمِ فِي الْجَنَّةِ هَكَذَا (صحیح بخاری، حدیث 6005) یعنی میں اور یتیم کی کفالت کرنے والا جنت میں اس طرح ساتھ ہوں گے۔ یہ تعلیمات ہمیں یتیموں کی سرپرستی، شفقت اور بہترین تربیت کی اہمیت یاد دلاتی ہیں۔",
      "محترم مومنین و مومنات! بقیۃ اللہ ویلفیئر فاؤنڈیشن محض ایک ادارہ نہیں بلکہ یتیم اور مستحق بچوں کی امید، تعلیم اور روشن مستقبل کی ایک کوشش ہے۔ ہم تمام اہلِ خیر، مخیر حضرات اور دردِ دل رکھنے والے احباب سے گزارش کرتے ہیں کہ اس مقدس مشن میں ہمارا ساتھ دیں۔ آپ کا مالی تعاون، زکوٰۃ، صدقات، عطیات اور دیگر خدمات ان بچوں کی زندگیوں میں مثبت تبدیلی لا سکتی ہیں۔ زکوٰۃ کی رقم صرف شرعی مصارف اور متعلقہ شرعی شرائط کے مطابق استعمال کی جائے گی۔",
      "بارگاہِ الٰہی میں دعا ہے کہ اللہ تعالیٰ ہماری اس حقیر کاوش کو قبول فرمائے، تمام معاونین و مخیر حضرات کے رزق و عمر میں برکت عطا فرمائے اور ہمیں محمد و آلِ محمد علیہم السلام کی سیرت پر چلتے ہوئے خدمتِ انسانیت کی توفیق دے۔ خداوندِ عالم بحقِ محمد و آلِ محمد علیہم السلام ہمیں امامِ زمانہ عجل اللہ تعالیٰ فرجہ الشریف کے حقیقی منتظرین اور خدمت گزاروں میں قرار دے۔ والسلام مع الاکرام",
    ],
  },
};

const quotes = [
  {
    title: "رہبر کا پیغام",
    text: "طلبہ کسی بھی قوم کا قیمتی سرمایہ اور روشن مستقبل کی امید ہوتے ہیں۔ انہیں چاہیے کہ علم کے حصول، اخلاق و کردار کی تعمیر اور اپنی صلاحیتوں کو پروان چڑھانے پر بھرپور توجہ دیں، تاکہ وہ ایک باشعور، باصلاحیت اور ذمہ دار معاشرے کی تشکیل میں اپنا کردار ادا کر سکیں۔",
    by: "شہید آیت اللہ العظمیٰ سید علی خامنہ ای",
    image: "/images/rehbar.jpg",
  },
  {
    title: "قائد کا پیغام",
    text: "تعلیم آپ کے لیے زندگی کی سب سے بڑی ضرورت ہے۔ اپنے علم میں اضافہ کریں، اپنے کردار کو مضبوط بنائیں اور نظم و ضبط کو اپنی زندگی کا حصہ بنائیں۔ آپ ہی پاکستان کا مستقبل اور قوم کی امید ہیں۔",
    by: "قائدِ اعظم محمد علی جناحؒ",
    image: "/images/quaid.jpg",
  },
];

// تدریسی و انتظامی عملہ
const team = [
  { role: "سرپرستِ اعلیٰ", name: "حجت الاسلام شیخ محمد حسین مبلغی", degree: "", image: "/images/patron.jpg" },
  { role: "مدیرِ اعلیٰ", name: "حجت الاسلام شیخ انور نوری", degree: "", image: "/images/director.jpg" },
  { role: "مینجمنٹ ڈائریکٹر", name: "محمد ثقلین", degree: "BS PA&G", image: "/images/staff-saqlain.jpg" },
  { role: "اکیڈمک ڈائریکٹر", name: "سید مہدی شاہ", degree: "BS Physics", image: "/images/staff-mehdi.jpg" },
  { role: "مدرس", name: "شیخ محمد حنان", degree: "BA Islamic", image: "/images/staff-hannan.jpg" },
  { role: "ٹیچر", name: "روزی خان", degree: "BS Math", image: "/images/staff-rozi.jpg" },
  { role: "ڈرائیور", name: "علی حیدر", degree: "", image: "/images/staff-ali.jpg" },
  { role: "باورچی", name: "نثار علی", degree: "", image: "/images/staff-nisar.jpg" },
];

// ہاسٹل سسٹم: ہم نصابی سرگرمیاں
const hostelActivities = [
  "نمازِ باجماعت",
  "ٹیوشن کی تیاری",
  "دعائے عہد و ندامت",
  "درسِ اخلاق",
  "گروپ ڈسکشن و مطالعہ",
  "ہفتہ وار صفائی مہم",
  "طلاب و اساتذہ کی مشترکہ میٹنگ",
  "روزانہ اور ہفتہ وار ٹیسٹ",
];

const facilities = [
  "ہاسٹل کی سہولت",
  "معیاری تعلیم، مثالی تربیت",
  "ابتدائی طبی امداد کی سہولیات",
  "دوستانہ و برادرانہ ماحول",
  "روزانہ اور ہفتہ وار ٹیسٹ",
  "واٹر فلٹر پلانٹ کی سہولت",
];

const features = [
  "24 گھنٹے نگرانی",
  "منظم ٹائم ٹیبل",
  "انفرادی توجہ",
  "گھر سے باہر گھر جیسا ماحول",
  "تخلیقی و تحقیقی سرگرمیاں",
];

const admission = {
  steps: ["تحریری ٹیسٹ", "انٹرویو", "تربیتی ورکشاپ"],
  // Kaghazi form (PDF) ke "Compulsory Documents" wali fehrist
  requiredDocuments: [
    "گزشتہ جماعت کی مارک شیٹ",
    "4 عدد حالیہ پاسپورٹ سائز تصاویر",
    "سکول چھوڑنے کا سرٹیفکیٹ",
    "طالب علم کا شناختی کارڈ / ب-فارم",
    "والد کا ڈیتھ سرٹیفکیٹ (اگر لاگو ہو)",
    "سرپرست کا شناختی کارڈ",
  ],
};

const studyVisitsText =
  "ادارے میں طلبہ کی علمی و عملی تربیت کے لیے مطالعاتی دوروں کا خصوصی اہتمام کیا جاتا ہے۔ ان دوروں کے ذریعے طلبہ کو کتابی علم کے ساتھ عملی مشاہدے اور تجربے کے مواقع فراہم کیے جاتے ہیں۔ تاریخی مقامات، سائنسی مراکز، تعلیمی اداروں اور دیگر اہم مقامات کا دورہ کروایا جاتا ہے۔ ان سرگرمیوں کا مقصد طلبہ کے علم میں وسعت، تجسس اور تحقیق کا جذبہ پیدا کرنا ہے۔ اس سے طلبہ کی مشاہداتی صلاحیتوں، خود اعتمادی اور سماجی شعور میں اضافہ ہوتا ہے۔ ہم تعلیم کو صرف کلاس روم تک محدود رکھنے کے بجائے عملی زندگی سے جوڑنے پر یقین رکھتے ہیں۔";

// سرگرمیاں اور پروگرام (activities page + home page)
// badge = unwan ke upar chhota angrezi label ("" ho to nahi dikhta)
const programs = [
  {
    id: "study-visits",
    title: "مطالعاتی دورے",
    badge: "Study Visits",
    text: "تاریخی مقامات، سائنسی مراکز اور تعلیمی اداروں کے دورے، تاکہ طلبہ کتابی علم کو عملی مشاہدے سے جوڑ سکیں۔",
    images: ["/images/visit1.jpg", "/images/trip-lion.jpg", "/images/trip-group.jpg", "/images/visit5.jpg"],
  },
  {
    id: "study-tour",
    title: "اسٹڈی ٹور",
    badge: "Study Tour",
    text: "طلبہ کے لیے تفریحی و تعلیمی سفر، جن میں کھیل، گروپ سرگرمیاں اور اجتماعی کھانا شامل ہوتا ہے۔",
    images: ["/images/tour1.jpg", "/images/tour3.jpg", "/images/tour2.jpg", "/images/tour4.jpg"],
  },
  {
    id: "medical",
    title: "میڈیکل ٹیم معائنہ",
    badge: "Medical Team Inspection",
    text: "طلبہ کا باقاعدہ طبی معائنہ اور ابتدائی طبی امداد کی سہولت، تاکہ ہر بچہ صحت مند رہ کر تعلیم جاری رکھ سکے۔",
    images: ["/images/medical1.jpg", "/images/medical2.jpg", "/images/medical3.jpg"],
  },
  {
    id: "shaban",
    title: "جشنِ انوارِ شعبان",
    badge: "Jashn-e-Anwar-e-Shaban",
    text: "ماہِ شعبان کی مبارک ولادتوں کی مناسبت سے ادارے میں سالانہ جشن، جس میں طلبہ اور مہمانانِ گرامی شرکت کرتے ہیں۔",
    images: ["/images/shaban1.jpg", "/images/shaban2.jpg", "/images/shaban3.jpg"],
  },
  {
    id: "iftar",
    title: "رمضان افطاری پروگرام",
    badge: "Ramadan Iftar Program",
    text: "ماہِ رمضان میں طلبہ، اہلِ علاقہ اور مستحق افراد کے لیے اجتماعی افطاری کا اہتمام۔",
    images: ["/images/iftar2.jpg", "/images/iftar1.jpg", "/images/iftar3.jpg"],
  },
  {
    id: "quds",
    title: "یوم القدس",
    badge: "Al-Quds Day",
    text: "مظلومینِ فلسطین سے اظہارِ یکجہتی کے لیے طلبہ کی یوم القدس کے پروگرام میں شرکت۔",
    images: ["/images/quds1.jpg", "/images/quds2.jpg"],
  },
  {
    id: "muharram",
    title: "سالانہ عشرہ محرم و ایامِ فاطمیہ",
    badge: "Muharram & Ayyam-e-Fatimiyya",
    text: "ہر سال عشرۂ محرم اور ایامِ فاطمیہ کی مجالس کا انعقاد، جن میں طلبہ کی دینی و اخلاقی تربیت کی جاتی ہے۔",
    images: ["/images/muharram1.jpg", "/images/muharram2.jpg", "/images/muharram3.jpg"],
  },
];

const achievement = {
  title: "نئی عمارت کا افتتاح",
  text: "اہلِ خیر کے تعاون سے ادارے کی نئی عمارت مکمل ہوئی، جس کا افتتاح علمائے کرام اور معززینِ علاقہ کی موجودگی میں کیا گیا۔ نئی عمارت میں کلاس رومز، ہاسٹل اور طلبہ کے لیے بہتر سہولیات میسر ہیں۔",
  images: ["/images/opening.jpg", "/images/opening-speech.jpg", "/images/opening-guests.jpg", "/images/opening-guests2.jpg"],
  construction: ["/images/build1.jpg", "/images/build2.jpg", "/images/build3.jpg", "/images/build4.jpg"],
};

const futurePlans = [
  { title: "سولر سسٹم", badge: "Solar System", text: "بجلی کے اخراجات کم کرنے اور بلا تعطل سہولت کے لیے ادارے میں سولر سسٹم کی تنصیب۔", image: "/images/future-solar.jpg" },
  { title: "کالج کا قیام", badge: "College", text: "طلبہ کو ایف اے / ایف ایس سی اور اعلیٰ تعلیم تک پہنچانے کے لیے اپنا کالج۔", image: "/images/future-college.jpg" },
  { title: "عمارت کی توسیع", badge: "Extend Building", text: "مزید بچوں کو داخلہ دینے کے لیے کلاس رومز اور ہاسٹل کی توسیع۔", image: "/images/future-building.jpg" },
];

// شعبۂ مالیات: عطیات کی اقسام
const donationIntro =
  "چونکہ یہ ادارہ اپنی مدد آپ کے تحت چل رہا ہے، اس لیے ادارے کی مالی ضروریات کو پورا کرنے کے لیے مندرجہ ذیل ذرائع سے استفادہ کیا جاتا ہے:";

// "value" database mein jati hai (donation form): isay NA badlein, en.ts mein bhi bilkul yahi hai.
// label = card par bara naam, sub = neeche chhota angrezi naam, image = card ki tasveer.
const donationTypes = [
  { value: "Public Donation" as const, label: "عوامی چندہ", sub: "Public Donation", image: "/images/visitor5.jpg" },
  { value: "Monthly Membership" as const, label: "ماہانہ ممبرشپ", sub: "Monthly Membership", image: "/images/group-hall.jpg" },
  { value: "Khums" as const, label: "خمس", sub: "Khums", image: "/images/muharram2.jpg" },
  { value: "Sadaqat & Donations" as const, label: "صدقات و عطیات", sub: "Sadaqat & Donations", image: "/images/iftar1.jpg" },
  { value: "Monthly Student Fee" as const, label: "ماہانہ فیسِ طلبہ", sub: "Monthly Student Fee", image: "/images/class-rows.jpg" },
  { value: "Sponsorship" as const, label: "کفالت (یتیم بچے کی سرپرستی)", sub: "Sponsorship", image: "/images/uniform-group.jpg" },
  { value: "Zakat" as const, label: "زکوٰۃ", sub: "Zakat", image: "/images/hostel-meal2.jpg" },
  { value: "Nadhr (Vows)" as const, label: "نذورات", sub: "Nadhr (Vows)", image: "/images/shaban3.jpg" },
  { value: "Kaffarah" as const, label: "کفارات", sub: "Kaffarah", image: "/images/iftar2.jpg" },
  { value: "Radd al-Mazalim" as const, label: "ردِ مظالم", sub: "Radd al-Mazalim", image: "/images/medical1.jpg" },
  { value: "Other Religious Contributions" as const, label: "دیگر وجوہاتِ شرعیہ", sub: "Other Religious Contributions", image: "/images/hostel-study.jpg" },
];

const galleryAlbums = [
  { id: "campus", title: "ادارہ و ہاسٹل", images: ["hostel-corridor", "hostel-room", "class-rows", "hostel-study", "hostel-meal", "class-lecture", "assembly"] },
  { id: "admission", title: "داخلہ ٹیسٹ", images: ["admission-test1", "admission-test2", "assembly"] },
  { id: "trips", title: "مطالعاتی دورے و ٹور", images: ["tour1", "tour2", "tour3", "tour4", "visit1", "visit2", "visit3", "visit4", "visit5", "trip-lion", "trip-group", "trip-hall", "cave-trip"] },
  { id: "events", title: "پروگرامز", images: ["shaban1", "shaban2", "shaban3", "iftar1", "iftar2", "iftar3", "quds1", "quds2", "muharram1", "muharram2", "muharram3"] },
  { id: "medical", title: "میڈیکل", images: ["medical1", "medical2", "medical3"] },
  { id: "building", title: "نئی عمارت", images: ["opening", "opening-speech", "opening-guests", "opening-guests2", "build1", "build2", "build3", "build4"] },
  { id: "visitors", title: "مہمان", images: ["visitor1", "visitor2", "visitor3", "visitor4", "visitor5", "visitor6", "group-hall", "uniform-group"] },
];

const faqs = [
  {
    q: "ادارے میں داخلہ کن بچوں کو دیا جاتا ہے؟",
    a: "شہداء کے بچوں، یتیم اور نادار بچوں کو ترجیحی بنیادوں پر داخلہ دیا جاتا ہے۔ داخلہ تحریری ٹیسٹ، انٹرویو اور تربیتی ورکشاپ کے بعد ہوتا ہے۔",
  },
  {
    q: "کیا بچوں کے لیے رہائش کی سہولت موجود ہے؟",
    a: "جی ہاں، ادارے میں ہاسٹل کی سہولت موجود ہے جہاں 24 گھنٹے نگرانی، منظم ٹائم ٹیبل، کھانا اور ابتدائی طبی امداد میسر ہے۔",
  },
  {
    q: "کیا زکوٰۃ اور خمس ادارے کو دیا جا سکتا ہے؟",
    a: "جی ہاں۔ زکوٰۃ کی رقم صرف شرعی مصارف اور متعلقہ شرعی شرائط کے مطابق استعمال کی جاتی ہے۔ عطیہ بھیجتے وقت اس کی قسم ضرور بتائیں۔",
  },
  {
    q: "میں کسی یتیم بچے کی کفالت کیسے کر سکتا ہوں؟",
    a: "عطیہ صفحے پر فارم پُر کریں اور \"کفالت\" منتخب کریں۔ ہماری ٹیم آپ سے رابطہ کر کے تفصیلات طے کرے گی۔",
  },
  {
    q: "عطیہ بھیجنے کے بعد کیا کروں؟",
    a: "رقم بھیجنے کے بعد عطیہ فارم پُر کر دیں یا رسید کی تصویر واٹس ایپ پر بھیج دیں تاکہ ہم آپ کا عطیہ درج کر کے آپ کو اطلاع دے سکیں۔",
  },
];

// =====================================================================
//  HADITH (home page par bara quote). "arabic" dono zabanon mein ek jaisa.
// =====================================================================
const hadith = {
  arabic: "أَنَا وَكَافِلُ الْيَتِيمِ فِي الْجَنَّةِ هَكَذَا",
  translation: "میں اور یتیم کی کفالت کرنے والا جنت میں اس طرح ساتھ ہوں گے۔",
  source: "صحیح بخاری، حدیث 6005",
};

// =====================================================================
//  CHHOTE BUTTON AUR LABELS (poori website mein)
// =====================================================================
const labels = {
  donate: "عطیہ دیں",
  readMore: "مزید پڑھیں",
  skipLink: "مواد پر جائیں",
  menu: "مینو",
  phone: "فون",
  logoAlt: "BWF logo",
  registered: "رجسٹرڈ ادارہ",
  registrationNo: "رجسٹریشن نمبر",
  whatsappContact: "واٹس ایپ پر رابطہ",
  copy: "کاپی کریں",
  copied: "کاپی ہو گیا ✓",
  // Zaban badalne ka button: Urdu safhe par "English" likha aata hai
  switchTo: "English",
  switchToHint: "یہ صفحہ انگریزی میں دیکھیں",
};

// Atiye ki dawat: 4 safhon ke aakhir ke qareeb, aur "title" mobile ki neeche wali patti mein bhi
const donateCta = {
  title: "ایک یتیم بچے کی تعلیم کی کفالت کریں",
  text: "آپ کا عطیہ ایک بچے کی تعلیم، خوراک اور رہائش میں مدد کرتا ہے۔",
};

// Footer: sab se upar wali patti (CTA) aur columns ke unwan
const footer = {
  ctaTitle: "کیا آپ کسی یتیم بچے کا مستقبل روشن کرنا چاہتے ہیں؟",
  ctaHighlight: "مستقبل روشن",
  ctaButton: "کفالت کریں",
  ctaHref: "/donate#form",
  linksTitle: "صفحات",
  contactTitle: "رابطہ",
  bankTitle: "عطیات کے لیے",
  facebookLabel: "فیس بک",
  copyright: `© ${site.name}، ${site.city}`,
};

// Pehli dafa aane wale ko angrezi safhe ke neeche ye chhoti patti dikhti hai
// (sirf angrezi safhon par, is liye ye dono files mein ek jaisi hai)
const banner = {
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
const forms = {
  select: "منتخب کریں",
  sending: "بھیجا جا رہا ہے...",
  demoNote: "(ڈیمو موڈ: ابھی ڈیٹا بیس منسلک نہیں، اس لیے ڈیٹا محفوظ نہیں ہوا)",
  admission: {
    // Zaroori khane ka * form khud lagata hai: yahan na likhein
    studentInfo: "طالب علم کی معلومات",
    studentName: "طالب علم کا پورا نام",
    fatherName: "والد کا نام",
    dateOfBirth: "تاریخِ پیدائش",
    nationality: "قومیت",
    nationalityDefault: "پاکستانی",
    bForm: "ب-فارم نمبر",
    gender: "جنس",
    religion: "مذہب",
    fatherCnic: "والد کا شناختی کارڈ نمبر",
    fatherCnicHelp: "13 ہندسے۔ اگر والد حیات نہیں تو یہ خانہ خالی چھوڑ سکتے ہیں۔",
    // Values angrezi mein database mein jati hain. NA badlein.
    genderOptions: [
      { value: "Male" as const, label: "لڑکا" },
      { value: "Female" as const, label: "لڑکی" },
    ],
    parentsInfo: "والدین",
    fatherAlive: "کیا آپ کے والد حیات ہیں؟",
    // Yes = pehle se maujood "hayat" wali value, No = "wafat" wali. Values NA badlein.
    fatherAliveOptions: [
      { value: "حیات (نادار / مستحق)" as const, label: "جی ہاں" },
      { value: "وفات پا چکے" as const, label: "نہیں" },
    ],
    motherAlive: "کیا آپ کی والدہ حیات ہیں؟",
    // Values angrezi mein database mein jati hain. NA badlein.
    motherAliveOptions: [
      { value: "Alive" as const, label: "جی ہاں" },
      { value: "Deceased" as const, label: "نہیں" },
    ],
    fatherDeath: "والد کی تاریخِ وفات",
    motherDeath: "والدہ کی تاریخِ وفات",
    educationInfo: "تعلیم",
    // Sirf admin panel mein purani darkhwastein dikhane ke liye
    fatherStatusOptions: [
      { value: "شہید" as const, label: "شہید" },
      { value: "وفات پا چکے" as const, label: "وفات پا چکے" },
      { value: "حیات (نادار / مستحق)" as const, label: "حیات (نادار / مستحق)" },
    ],
    applyingClass: "کس جماعت میں داخلہ چاہیے",
    lastClass: "آخری پاس شدہ جماعت",
    previousSchool: "سابقہ سکول کا نام",
    testCentre: "داخلہ ٹیسٹ کا مرکز",
    guardianInfo: "سرپرست اور رابطہ",
    guardianName: "سرپرست کا نام",
    guardianHelp: "اگر والد حیات نہیں تو یہ لازمی ہے۔ اگر والد حیات ہیں اور خود سرپرست ہیں تو سرپرست کا نام، رشتہ اور شناختی کارڈ نمبر خالی چھوڑ دیں۔",
    guardianRelation: "طالب علم سے رشتہ",
    guardianCnic: "سرپرست کا شناختی کارڈ نمبر",
    contactNumber: "رابطہ نمبر",
    whatsappNumber: "واٹس ایپ نمبر",
    sameAsContact: "رابطہ نمبر ہی واٹس ایپ نمبر ہے",
    address: "گھر کا پتہ",
    paymentInfo: "رجسٹریشن فیس",
    feeLabel: "واجب الادا فیس",
    paymentText: "نیچے دیے گئے کسی ایک اکاؤنٹ میں فیس بھیجیں، پھر اگلے حصے میں رسید اپ لوڈ کریں۔",
    transactionId: "ٹرانزیکشن آئی ڈی (Transaction ID)",
    uploadsInfo: "دستاویزات اپ لوڈ کریں",
    uploadsText: "ہر ایک کے لیے ایک فائل، زیادہ سے زیادہ 10 ایم بی۔ آپ فون سے صاف تصویر بھی لے سکتے ہیں۔",
    receipt: "فیس کی رسید",
    deathCertificate: "والد کا ڈیتھ سرٹیفکیٹ",
    deathCertificateNote: "اگر آپ کے والد حیات نہیں تو ان کا ڈیتھ سرٹیفکیٹ اپ لوڈ کرنے کے لیے \"والدین\" والے حصے میں \"نہیں\" منتخب کریں۔",
    photo: "پاسپورٹ سائز تصویر",
    guardianCnicFile: "والدین یا سرپرست کا شناختی کارڈ",
    optional: "اختیاری",
    fileTypes: "JPG، PNG یا PDF",
    photoTypes: "صرف JPG یا PNG",
    chooseFile: "فائل منتخب کریں",
    removeFile: "ہٹائیں",
    preparing: "فائل تیار ہو رہی ہے...",
    uploading: "اپ لوڈ ہو رہی ہے",
    uploaded: "اپ لوڈ ہو گئی",
    declarationInfo: "اقرار نامہ",
    declaration: "میں اقرار کرتا / کرتی ہوں کہ اس فارم میں دی گئی تمام معلومات میرے علم کے مطابق درست ہیں۔ غلط معلومات کی صورت میں میری درخواست منسوخ کی جا سکتی ہے۔",
    bringNote: "نوٹ: داخلہ ٹیسٹ کے دن پرنٹ کیا ہوا دستخط شدہ فارم اور اپنی دستاویزات اپنے منتخب کردہ ٹیسٹ مرکز پر ساتھ لائیں۔ بچوں کی معلومات مکمل طور پر رازداری میں رکھی جاتی ہیں۔",
    errors: {
      required: "یہ خانہ پُر کریں۔",
      choose: "براہِ کرم ایک انتخاب کریں۔",
      date: "درست تاریخِ پیدائش لکھیں۔",
      bForm: "ب-فارم نمبر 13 ہندسوں کا ہونا چاہیے۔",
      cnic: "شناختی کارڈ نمبر 13 ہندسوں کا ہونا چاہیے۔",
      deathDate: "درست تاریخ لکھیں۔ یہ آنے والی تاریخ نہیں ہو سکتی۔",
      phone: "درست فون نمبر لکھیں، مثلاً 03001234567۔",
      fileMissing: "یہ فائل اپ لوڈ کریں۔",
      fileType: "صرف JPG، PNG یا PDF فائل اپ لوڈ ہو سکتی ہے۔",
      photoType: "صرف JPG یا PNG تصویر اپ لوڈ ہو سکتی ہے۔",
      fileSize: "یہ فائل بہت بڑی ہے۔ حد 10 ایم بی ہے۔",
      upload: "یہ فائل اپ لوڈ نہیں ہو سکی۔ انٹرنیٹ چیک کر کے دوبارہ کوشش کریں۔",
      declaration: "آگے بڑھنے کے لیے اس خانے پر نشان لگائیں۔",
    },
    closedNow: "داخلے ابھی بند ہو گئے ہیں، اس لیے یہ درخواست نہیں بھیجی گئی۔ آپ کے جوابات اسی صفحے پر موجود ہیں۔ صفحہ چھوڑنے سے پہلے ہمارے دفتر سے رابطہ کریں۔",
    choiceGone: "آپ کی منتخب کردہ جماعت یا ٹیسٹ مرکز اب دستیاب نہیں۔ دوبارہ انتخاب کریں۔ آپ کے باقی جوابات موجود ہیں۔",
    checkFields: "اوپر نشان زدہ جوابات درست کریں۔",
    uploadFailed: "کچھ فائلیں اپ لوڈ نہیں ہو سکیں، اس لیے آپ کی درخواست ابھی نہیں بھیجی گئی۔ آپ کے جوابات محفوظ ہیں، دوبارہ کوشش کریں۔",
    error: "معذرت، فارم نہیں بھیجا جا سکا۔ دوبارہ کوشش کریں یا فون پر رابطہ کریں۔",
    submit: "درخواست جمع کریں",
    successTitle: "آپ کی درخواست موصول ہو گئی",
    successText: "آپ کا ٹریکنگ نمبر یہ ہے، اسے محفوظ کر لیں:",
    successCentre: "آپ کا داخلہ ٹیسٹ مرکز:",
    successBring: "ہماری ٹیم آپ سے رابطہ کر کے داخلہ ٹیسٹ کی تاریخ بتائے گی۔ اس دن دستخط شدہ فارم اور دستاویزات کے ساتھ اسی مرکز پر آئیں۔",
  },
  // Form bhejne ke baad "Print" aur chhapa hua form (components/AdmissionPrint.tsx).
  // Tarteeb public/forms/admission-form.pdf wali hai. Halaf nama (affidavit) shared.ts mein hai.
  admissionPrint: {
    button: "اپنا داخلہ فارم پرنٹ کریں",
    instruction: "یہ فارم پرنٹ کریں، اس پر دستخط کریں، اور داخلہ ٹیسٹ کے دن اپنی دستاویزات کے ساتھ لائیں۔",
    pdfHelp: "پرنٹر نہیں ہے؟ پرنٹ والی ونڈو میں \"Save as PDF\" منتخب کریں اور فائل بعد میں پرنٹ کروا لیں۔",
    warning: "فارم ابھی پرنٹ یا محفوظ کر لیں۔ یہ صفحہ چھوڑنے کے بعد فارم دوبارہ پرنٹ نہیں ہو سکے گا۔",
    blocked: "اگر بٹن دبانے پر کچھ نہ ہو (مثلاً واٹس ایپ یا فیس بک کے اندر) تو اپنا ٹریکنگ نمبر دے کر ہمارے دفتر سے رابطہ کریں، ہم فارم پرنٹ کر دیں گے۔",
    place: "(رجسٹرڈ) سہالہ، اسلام آباد",
    title: "داخلہ فارم",
    tracking: "ٹریکنگ نمبر",
    submitted: "جمع کرانے کی تاریخ",
    photoBox: "پاسپورٹ سائز تصویر",
    student: "طالب علم کی معلومات",
    fullName: "پورا نام",
    fatherName: "والد کا نام",
    fatherCnic: "والد کا شناختی کارڈ نمبر",
    gender: "جنس",
    birth: "تاریخِ پیدائش",
    religion: "مذہب",
    nationality: "قومیت",
    bForm: "ب-فارم / رجسٹریشن نمبر",
    orphan: "یتیم طالب علم کی تفصیل",
    father: "والد",
    mother: "والدہ",
    alive: "حیات",
    deceased: "وفات پا چکے",
    fatherDeath: "والد کی تاریخِ وفات (اگر لاگو ہو)",
    motherDeath: "والدہ کی تاریخِ وفات (اگر لاگو ہو)",
    supporting: "متعلقہ دستاویزات منسلک ہیں",
    yes: "جی ہاں",
    no: "نہیں",
    academic: "تعلیمی معلومات",
    applyingClass: "داخلے کی جماعت",
    previousSchool: "سابقہ سکول (اگر ہو)",
    lastClass: "آخری پاس شدہ جماعت",
    guardian: "سرپرست کی معلومات",
    guardianName: "سرپرست کا نام",
    relation: "طالب علم سے رشتہ",
    relationFather: "والد",
    cnic: "شناختی کارڈ نمبر",
    phone: "رابطہ نمبر",
    address: "رہائشی پتہ",
    test: "داخلہ ٹیسٹ اور فیس",
    centre: "داخلہ ٹیسٹ کا مرکز",
    testDate: "داخلہ ٹیسٹ کی تاریخ",
    whatsapp: "واٹس ایپ نمبر",
    fee: "رجسٹریشن فیس",
    transaction: "ٹرانزیکشن آئی ڈی",
    uploaded: "آن لائن اپ لوڈ کی گئی دستاویزات",
    declared: "آن لائن اقرار نامہ قبول کیا",
    office: "صرف دفتری استعمال کے لیے",
    admissionNo: "داخلہ نمبر",
    classAssigned: "دی گئی جماعت",
    admissionDate: "داخلے کی تاریخ",
    remarks: "ریمارکس",
    signature: "مجاز دستخط",
    schoolStamp: "سکول کی مہر",
    documents: "لازمی دستاویزات",
    copy: "طالب علم کی کاپی",
    studentName: "طالب علم کا نام",
    copyClass: "جماعت",
    regNo: "رجسٹریشن نمبر",
    date: "تاریخ",
    stamp: "مہر",
  },
  donation: {
    name: "آپ کا نام *",
    phone: "فون / واٹس ایپ *",
    email: "ای میل",
    city: "شہر / ملک",
    type: "عطیہ کی قسم *",
    amount: "رقم (روپے)",
    method: "ذریعہ",
    methods: [
      { value: "Bank" as const, label: "بینک ٹرانسفر" },
      { value: "Easypaisa" as const, label: "ایزی پیسہ" },
      { value: "JazzCash" as const, label: "جاز کیش" },
      { value: "Cash" as const, label: "نقد (دفتر میں)" },
      { value: "Pledge" as const, label: "ابھی نہیں بھیجا، رابطہ کریں" },
    ],
    reference: "ٹرانزیکشن آئی ڈی (اگر ہو)",
    message: "پیغام",
    messagePlaceholder: "مثلاً: ایک یتیم بچے کی ماہانہ کفالت کرنا چاہتا ہوں",
    error: "معذرت، فارم نہیں بھیجا جا سکا۔ براہِ کرم واٹس ایپ پر رابطہ کریں۔",
    submit: "معلومات بھیجیں",
    successTitle: "جزاک اللہ خیراً",
    successText: "آپ کی معلومات موصول ہو گئی ہیں۔ ہماری ٹیم تصدیق کے بعد آپ سے رابطہ کرے گی۔",
  },
  contact: {
    name: "نام *",
    phone: "فون",
    email: "ای میل",
    kind: "پیغام کی قسم",
    kinds: [
      { value: "سوال" as const, label: "سوال" },
      { value: "شکایت" as const, label: "شکایت" },
      { value: "تجویز" as const, label: "تجویز" },
      { value: "رضاکار بننا چاہتا ہوں" as const, label: "رضاکار بننا چاہتا ہوں" },
    ],
    message: "پیغام *",
    error: "معذرت، پیغام نہیں بھیجا جا سکا۔ براہِ کرم فون پر رابطہ کریں۔",
    submit: "پیغام بھیجیں",
    successTitle: "شکریہ! آپ کا پیغام مل گیا",
    successText: "ہم جلد آپ سے رابطہ کریں گے۔",
  },
};

// =====================================================================
//  HAR SAFHE (page) KE UNWAN, CHHOTE JUMLE AUR TASVEEREIN
//  title     = bara unwan
//  highlight = unwan ka wo hissa jo rangeen dikhega (unwan mein hubahu hona chahiye,
//              warna poora unwan aam rang mein dikhega)
//  badge     = unwan ke upar chhota label ("" ho to nahi dikhta)
//  metaTitle = browser tab ka naam
// =====================================================================

const homePage = {
  hero: {
    // Bara unwan site.tagline hai ("تعلیم و تربیت کا روشن مینار")
    highlight: "روشن مینار",
    text: "شہداء کے بچوں، یتیم اور نادار بچوں کی کفالت، معیاری تعلیم، ہاسٹل اور دینی و اخلاقی تربیت کا ادارہ۔",
    applyButton: "داخلے کے لیے درخواست",
    photos: [
      { src: "/images/hostel-meal.jpg", alt: "طلبہ اجتماعی کھانے پر" },
      { src: "/images/visit5.jpg", alt: "طلبہ" },
      { src: "/images/tour1.jpg", alt: "اسٹڈی ٹور" },
    ],
    teamCard: "ہماری ٹیم",
    careCard: { value: "24/7", label: "نگرانی و رہائش" },
    tourCard: { label: "Study Tour", title: "طلبہ کے مطالعاتی دورے اور ٹور", place: "اسلام آباد و گرد و نواح" },
  },
  welcome: {
    badge: "Welcome to BWF",
    title: "بقیۃ اللہ ویلفیئر فاؤنڈیشن میں خوش آمدید",
    highlight: "خوش آمدید",
    image: "/images/uniform-group.jpg",
    imageAlt: "ادارے کے طلبہ",
  },
  mission: { badge: "Our Mission", title: "نصب العین و اغراض و مقاصد", highlight: "نصب العین" },
  activities: { badge: "Activities & News", title: "ہماری سرگرمیوں کی جھلکیاں", highlight: "سرگرمیوں", button: "تمام سرگرمیاں" },
  hostel: {
    badge: "Boarding & Facilities",
    title: "ہاسٹل اور سہولیات",
    highlight: "سہولیات",
    text: "گھر سے باہر گھر جیسا ماحول: رہائش، کھانا، 24 گھنٹے نگرانی اور منظم ٹائم ٹیبل کے ساتھ معیاری تعلیم اور مثالی تربیت۔",
    button: "ہاسٹل سسٹم دیکھیں",
    images: ["/images/hostel-study.jpg", "/images/hostel-corridor.jpg", "/images/class-rows.jpg", "/images/medical1.jpg"],
  },
  sponsorship: {
    badge: "Sponsorship",
    title: "کفالت کے مشن کا حصہ بنیں",
    highlight: "کفالت",
    text: "آپ کا آج کا تعاون کسی یتیم بچے کا کل روشن کر سکتا ہے۔",
    cards: [
      {
        title: "نئی عمارت اور مستقبل کے منصوبے",
        text: futurePlans.map((f) => f.title).join("، "), // mustaqbil ke mansubon ke naam khud yahan aa jate hain
        image: achievement.images[0],
        href: "/activities#future",
      },
      {
        title: "ایک بچے کی کفالت کریں",
        text: "تعلیم، رہائش، خوراک اور تربیت کی ذمہ داری میں شریک ہوں۔",
        image: "/images/class-lecture.jpg",
        href: "/donate#form",
      },
    ],
  },
};

const aboutPage = {
  metaTitle: "ہمارے بارے میں",
  hero: { title: "ہمارے بارے میں", highlight: "", badge: "About Us", text: site.tagline, image: "/images/opening-guests.jpg" },
  intro: { badge: "Introduction", title: "تعارف", image: "/images/group-hall.jpg" },
  bismillah: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
  objectives: { badge: "Mission & Objectives", title: "نصب العین و اغراض و مقاصد", highlight: "نصب العین", image: "/images/opening-speech.jpg" },
  team: { badge: "Our Team", title: "تدریسی و انتظامی عملہ", highlight: "عملہ" },
};

const hostelPage = {
  metaTitle: "تعلیم و ہاسٹل",
  hero: {
    title: "تعلیم و ہاسٹل",
    highlight: "ہاسٹل",
    badge: "Education & Boarding",
    text: "ہاسٹل میں رہائش پذیر طلاب کے لیے تعلیمی سرگرمیوں کے ساتھ ساتھ ہم نصابی سرگرمیاں، تاکہ علم اور کردار دونوں پروان چڑھیں۔",
    image: "/images/hostel-corridor.jpg",
  },
  system: {
    badge: "Hostel System",
    title: "ہاسٹل سسٹم",
    highlight: "",
    text: "ہاسٹل میں رہائش پذیر طلاب کے لیے روزمرہ کی ہم نصابی سرگرمیاں:",
    images: ["/images/hostel-study.jpg", "/images/hostel-meal.jpg", "/images/hostel-room.jpg"],
  },
  facilities: {
    badge: "Facilities & Features",
    title: "خصوصی سہولیات",
    highlight: "سہولیات",
    facilitiesTitle: "سہولیات",
    featuresTitle: "خصوصیات",
    images: ["/images/class-rows.jpg", "/images/class-lecture.jpg", "/images/hall-empty.jpg", "/images/build4.jpg"],
  },
  medical: {
    badge: "Medical Team Inspection",
    title: "میڈیکل",
    highlight: "",
    text: "ادارے میں طلبہ کا باقاعدہ طبی معائنہ کیا جاتا ہے اور ابتدائی طبی امداد کی سہولت ہر وقت موجود ہے۔ مستحق افراد کے لیے مفت ادویات کی فراہمی بھی ہمارے مقاصد میں شامل ہے۔",
    button: "داخلہ پالیسی دیکھیں",
    images: ["/images/medical1.jpg", "/images/medical2.jpg", "/images/medical3.jpg"],
  },
};

const activitiesPage = {
  metaTitle: "سرگرمیاں",
  hero: {
    title: "سرگرمیاں اور پروگرام",
    highlight: "پروگرام",
    badge: "Activities & Projects",
    text: "ہم تعلیم کو صرف کلاس روم تک محدود رکھنے کے بجائے عملی زندگی سے جوڑنے پر یقین رکھتے ہیں۔",
    image: "/images/tour1.jpg",
  },
  achievementsLink: "کامیابیاں",
  futureLink: "مستقبل کے منصوبے",
  achievements: { badge: "Our Achievements", highlight: "نئی عمارت", constructionTitle: "تعمیر کا سفر" },
  future: {
    badge: "Future Goals & Objectives",
    title: "مستقبل کے منصوبے",
    highlight: "مستقبل",
    text: "ان منصوبوں کی تکمیل آپ کے تعاون سے ہی ممکن ہے۔",
    button: "ان منصوبوں میں حصہ ڈالیں",
  },
  visitors: {
    badge: "Visitors",
    title: "معزز مہمان",
    highlight: "مہمان",
    text: "ادارے کا دورہ کرنے والے علمائے کرام، معززینِ علاقہ اور مہمانانِ گرامی۔",
    images: ["/images/visitor1.jpg", "/images/visitor2.jpg", "/images/visitor3.jpg", "/images/visitor4.jpg", "/images/visitor5.jpg", "/images/visitor6.jpg"],
  },
};

const galleryPage = {
  metaTitle: "گیلری",
  hero: {
    title: "تصویری گیلری",
    highlight: "گیلری",
    badge: "Photo Gallery",
    text: "ادارے کی سرگرمیوں، پروگرامز اور یادگار لمحات کی جھلکیاں۔",
    image: "/images/visitor1.jpg",
  },
  allPhotos: "تمام تصاویر",
  close: "بند کریں",
  previous: "پچھلی تصویر",
  next: "اگلی تصویر",
};

const admissionPage = {
  metaTitle: "داخلہ",
  hero: {
    title: "داخلہ پالیسی و آن لائن درخواست",
    highlight: "آن لائن درخواست",
    badge: "Admissions",
    text: "داخلہ شہداء کے بچوں، یتیم اور نادار بچوں کے لیے ہے۔ داخلے کھلے ہوں تو آپ آن لائن درخواست دے سکتے ہیں۔",
    image: "/images/admission-test2.jpg",
  },
  info: {
    title: "اہم معلومات",
    items: [
      "امیدوار کا اپنے منتخب کردہ داخلہ ٹیسٹ مرکز پر حاضر ہونا لازمی ہے۔",
      "یتیم اور باصلاحیت طلبہ داخلہ ٹیسٹ اور انٹرویو میں میرٹ پر پورا اترنے کی صورت میں مفت تعلیم حاصل کر سکتے ہیں۔",
      "متعلقہ دستاویزات اور فیس کی رسید، جہاں لاگو ہو، اپ لوڈ کرنا لازمی ہے۔",
      "غلط معلومات کی صورت میں درخواست مسترد کی جا سکتی ہے۔",
    ],
  },
  // Dakhla khula / band ka dabba. Asal notice aur tareekhein: admin panel > Admission settings
  status: {
    openTitle: "داخلے کھلے ہیں",
    closedTitle: "داخلے بند ہیں",
    openDefault: "آپ اسی صفحے پر موجود فارم سے آن لائن درخواست دے سکتے ہیں۔",
    closedDefault: "اس وقت درخواستیں وصول نہیں کی جا رہیں۔ براہِ کرم کچھ عرصے بعد یہ صفحہ دوبارہ دیکھیں۔",
    opens: "داخلے کھلنے کی تاریخ",
    closes: "درخواست کی آخری تاریخ",
    classes: "جماعتیں",
    centres: "داخلہ ٹیسٹ کے مراکز",
    fee: "رجسٹریشن فیس",
    testDate: "داخلہ ٹیسٹ کی تاریخ",
    pakistanTime: "پاکستانی وقت",
    contactTitle: "کوئی سوال ہے؟ ہم سے رابطہ کریں",
    applyButton: "آن لائن درخواست دیں",
    detailsButton: "داخلے کی تفصیل دیکھیں",
  },
  process: {
    badge: "Admission Process",
    title: "داخلے کا طریقۂ کار",
    highlight: "طریقۂ کار",
    documentsTitle: "داخلے کے لوازمات",
    images: ["/images/admission-test1.jpg", "/images/admission-test2.jpg", "/images/assembly.jpg"],
  },
  form: {
    badge: "Online Application",
    title: "آن لائن داخلہ فارم",
    highlight: "داخلہ فارم",
    text: "فارم جمع کرنے پر آپ کو ایک ٹریکنگ نمبر ملے گا۔ اسی نمبر سے آپ فون پر اپنی درخواست کی کیفیت معلوم کر سکتے ہیں۔",
  },
};

const donatePage = {
  metaTitle: "عطیہ دیں",
  hero: {
    title: "عطیہ دیں، کسی کا کل روشن کریں",
    highlight: "کل روشن",
    badge: "Donate",
    text: "ایک بچے کی تعلیم و تربیت پر خرچ کیا گیا سرمایہ درحقیقت ایک بہتر معاشرے کی تعمیر میں سرمایہ کاری ہے۔",
    image: "/images/iftar2.jpg",
  },
  channels: {
    badge: "How to Donate",
    title: "عطیات بھیجنے کے ذرائع",
    highlight: "ذرائع",
    text: "نیچے دیے گئے کسی بھی ذریعے سے رقم بھیجیں، پھر فارم پُر کریں یا رسید واٹس ایپ کریں۔",
    bankLabel: "بینک اکاؤنٹ",
    bankFields: { title: "Account Title", account: "Account No", iban: "IBAN", branch: "Branch Code" },
    whatsappButton: "رسید واٹس ایپ کریں",
    whatsappMessage: "السلام علیکم، میں نے عطیہ بھیجا ہے۔ رسید حاضر ہے۔",
  },
  categories: {
    badge: "Donation Categories",
    title: "شعبۂ مالیات",
    highlight: "مالیات",
    note: "زکوٰۃ کی رقم صرف شرعی مصارف اور متعلقہ شرعی شرائط کے مطابق استعمال کی جائے گی۔ عطیہ بھیجتے وقت اس کی قسم ضرور بتائیں۔",
  },
  form: {
    badge: "Donation & Sponsorship Form",
    title: "عطیہ / کفالت فارم",
    highlight: "کفالت",
    text: "رقم بھیجنے کے بعد یا کسی بچے کی کفالت کے لیے یہ فارم پُر کریں۔ ہماری ٹیم تصدیق کر کے آپ سے رابطہ کرے گی۔",
  },
};

const contactPage = {
  metaTitle: "رابطہ",
  hero: {
    title: "ہم سے رابطہ کریں",
    highlight: "رابطہ",
    badge: "Contact Us",
    text: "سوال، شکایت یا تجویز: ہم آپ کی بات سننے کے لیے حاضر ہیں۔",
    image: "/images/hall-empty.jpg",
  },
  cards: { address: "پتہ", phone: "فون", email: "ای میل", facebook: "فیس بک" },
  whatsappButton: "واٹس ایپ پر بات کریں",
  form: { badge: "Contact & Feedback Form", title: "پیغام بھیجیں", highlight: "" },
  mapTitle: "نقشہ",
  directionsButton: "راستہ دیکھیں",
  faqs: { badge: "FAQs", title: "اکثر پوچھے جانے والے سوالات", highlight: "سوالات" },
};

// HIGHLIGHTS: safhe ke neeche chalti hui khabron wali patti (admin panel > Highlights)
// enabled: on / off. place: home / all. speed: slow / normal / fast. link khali = sirf likhai.
const ticker = {
  enabled: "on",
  place: "home",
  speed: "normal",
  label: "جھلکیاں",
  pause: "جھلکیاں روکیں",
  play: "جھلکیاں چلائیں",
  captions: [
    { text: "ماہِ رجب، ماہِ شعبان اور ماہِ رمضان بندگی کے مہینے اور دلوں کی بہار ہیں۔", link: "", start: "", end: "" },
    { text: "اللہ کی راہ میں خرچ کریں اور اس کا قرب حاصل کریں۔", link: "/donate", start: "", end: "" },
  ],
  // Khud banne wali caption. [start] aur [end] ki jagah Admission settings ki tareekhein aati hain.
  admission: {
    enabled: "on",
    both: "داخلے [start] سے [end] تک کھلے ہیں۔ ابھی درخواست دیں",
    startOnly: "داخلے [start] سے کھلے ہیں۔ ابھی درخواست دیں",
    endOnly: "داخلے [end] تک کھلے ہیں۔ ابھی درخواست دیں",
    noDates: "داخلے کھلے ہیں۔ ابھی درخواست دیں",
  },
};

// GOOGLE (SEO): khali "" = safhe ka apna unwan aur jumla istemal hota hai.
// Aam taur par ye admin panel > SEO se bhara jata hai.
const seo = {
  home: { title: "", description: "" },
  about: { title: "", description: "" },
  hostel: { title: "", description: "" },
  activities: { title: "", description: "" },
  gallery: { title: "", description: "" },
  admission: { title: "", description: "" },
  donate: { title: "", description: "" },
  contact: { title: "", description: "" },
};

// Sab kuch ek jagah: website isi "ur" ko parhti hai
export const ur = {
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

// en.ts ko bilkul isi shakal ka hona chahiye (TypeScript khud check karta hai)
export type Content = typeof ur;
