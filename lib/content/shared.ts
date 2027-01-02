// =====================================================================
//  DONO ZABANON (English + Urdu) MEIN EK JAISI CHEEZEIN
//  Phone, email, bank aur wallet numbers sirf yahan badlein:
//  angrezi aur Urdu dono safhe khud badal jayenge.
// =====================================================================

export const contact = {
  registration: "RA-ROUNDU/01/2024",
  phones: ["0346 8113896", "0340 1611114"],
  whatsapp: "923468113896", // WhatsApp link ke liye (92 + number, bina 0)
  email: "bwfisb512@gmail.com",
  mapQuery: "G5XP+FH5, Sihala, Islamabad", // contact page ke naqshe par ye jagah dikhti hai
  mapUrl: "https://maps.app.goo.gl/L7ZLpcW1uF5X53i78", // "Get Directions" button
  facebookUrl: "https://www.facebook.com/", // TODO: client se asal Facebook page ka link le kar yahan lagayein
};

export const bank = {
  bankName: "Habib Metro Bank",
  title: "Baqiyatullah Welfare Foundation", // PDF mein "baqitiyatulla welfare foundation" likha hai: client se exact spelling confirm karein
  account: "027140125010",
  iban: "PK04MPBL0476027140125010",
  branch: "0476",
};

export const wallets = [
  { name: "Easypaisa", holder: "Muhammad Anwar", number: "0346 8113896" },
  { name: "JazzCash", holder: "Muhammad Anwar", number: "0309 5344013" },
];

// Chhape hue dakhla form ka halaf nama: public/forms/admission-form.pdf ka asal matn, sirf idare
// ka naam durust. Urdu printout mein bhi yehi angrezi matn chhapta hai jab tak client Urdu
// tarjuma manzoor na kare. Qanooni matn hai, is liye admin panel mein nahi: client se pooch kar badlein.
export const affidavit = {
  title: "Affidavit",
  // {student}, {father} aur {address} ki jagah form ke jawab aate hain
  opening:
    "I, {student}, son/daughter of {father} resident of {address}, hereby solemnly declare and affirm that I have obtained admission as a student in Baqiyatullah Welfare Foundation.",
  declare: "I declare that:",
  points: [
    "I shall fully abide by all rules, regulations, policies, and disciplinary guidelines of Baqiyatullah Welfare Foundation.",
    "I shall maintain discipline, good conduct, and moral behavior during my stay and studies in the institution.",
    "I shall respect the teachers, administration, and all staff members of the institution and follow their instructions at all times.",
    "In case of violation of any rule, regulation, or discipline of the institution, Baqiyatullah Welfare Foundation shall have the full right to take disciplinary action against me according to its policies, including warning, penalty, or expulsion.",
    "I shall not raise any objection to any administrative or legal action taken by the institution in accordance with its rules.",
  ],
  closing: "I have read and understood the contents of this affidavit carefully and am signing it willingly and without any pressure.",
  studentSignature: "Student's Signature",
  name: "Name",
  date: "Date",
  guardianSignature: "Parent / Guardian's Signature",
  cnic: "CNIC / ID Number",
  witnessSignature: "Witness Signature",
};
