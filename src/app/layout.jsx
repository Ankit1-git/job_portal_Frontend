import { Inter } from "next/font/google";
import "./globals.css";
import Providers from "./providers";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata = {
  title: "Hirely — Find Your Next Career Opportunity",
  description:
    "Discover top tech and creative roles, apply seamlessly, and connect with hiring teams.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-[#dfedf1]/45 font-sans text-slate-900 antialiased selection:bg-[#dfedf1] selection:text-[#077c8c]">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
