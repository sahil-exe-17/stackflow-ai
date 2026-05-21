import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "StackFlow AI",
  description: "Futuristic educational web application for stack operations",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen text-white overflow-x-hidden relative`}>
        <div className="fixed inset-0 w-full h-full pointer-events-none -z-20 bg-grid" />
        {/* Animated Background Particles / Glow */}
        <div className="fixed top-0 left-0 w-full h-full pointer-events-none -z-10">
          <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-emerald-500/20 rounded-full blur-[120px]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-cyan-500/20 rounded-full blur-[120px]" />
        </div>

        <Navbar />

        <main className="w-full min-h-[calc(100vh-80px)]">
          {children}
        </main>
      </body>
    </html>
  );
}
