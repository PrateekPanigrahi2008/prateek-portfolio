
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import IntroExperience from "@/components/IntroExperience";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Prateek | Full Stack Developer",
  description:
    "Prateek's personal portfolio showcasing projects, skills and software development journey.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <IntroExperience>{children}</IntroExperience>
      </body>
    </html>
  );
}
