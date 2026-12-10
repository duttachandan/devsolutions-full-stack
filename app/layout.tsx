import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import SmoothScroll from "@/components/smooth-scroll";
import AOSInit from "@/components/AOS";
import "aos/dist/aos.css";
import { Inter } from "next/font/google";
import Loader from "@/components/Loader";

export const metadata: Metadata = {
  title: "Devsolutions",
  description: "An It Solutions for your Online business",
  icons: {
    icon: "/icon.png",
    apple: "/icon.png"
  }
};

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export default function RootLayout({ children }: LayoutProps<"/">) {

  return (
    <html
      lang="en"
      className={`h-full antialiased ${inter.variable}`}
    >
      <body className="min-h-full flex flex-col">
        <Loader />
        <AOSInit />
        <Navbar />
        <SmoothScroll>
          <main className="min-h-screen">
            {children}
          </main>
        </SmoothScroll>
        {/* <div className="side_gap">
        </div> */}
      </body>
    </html>
  );
};
