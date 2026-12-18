import type { Metadata } from "next";
import "@fontsource-variable/inter/index.css";
import "./globals.css";
import "./course.css";
import "./study.css";
import "katex/dist/katex.min.css";
import "./books.css";
import "./lessons.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { catalog } from "@/lib/load-course";
export const metadata: Metadata = {
  title: "Field Controls Lab",
  description:
    "Explore control systems with interactive lessons, engineering labs and interview practice.",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Header modules={catalog()} />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
