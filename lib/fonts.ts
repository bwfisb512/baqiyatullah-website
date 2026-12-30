// Website aur admin panel dono ke fonts:
//  - Inter: angrezi safhe, aur Urdu safhon par numbers / angrezi lafz
//  - Noto Nastaliq Urdu: Urdu safhon ki sari likhai (unwan aur paragraph)
//  - Noto Naskh Arabic: sirf Quran / hadith ki Arabic, aur Urdu forms ke khane (input)
// Nastaliq aur Naskh "preload: false": angrezi safhe in bhari fonts ko download nahi karte.
import { Inter, Noto_Naskh_Arabic, Noto_Nastaliq_Urdu } from "next/font/google";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const nastaliq = Noto_Nastaliq_Urdu({ variable: "--font-nastaliq", subsets: ["arabic"], weight: ["400", "700"], preload: false });
const naskh = Noto_Naskh_Arabic({ variable: "--font-naskh", subsets: ["arabic"], weight: ["400", "700"], preload: false });

// <html> par lagane wali class
export const fontClasses = `${inter.variable} ${nastaliq.variable} ${naskh.variable} antialiased`;
