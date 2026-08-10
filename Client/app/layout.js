import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "NoteShare - Share Knowledge, Ace Exams",
  description: "Share and discover high-quality verified notes from top students across universities. Join thousands of students helping each other succeed.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
