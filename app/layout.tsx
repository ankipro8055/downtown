import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import SmoothScroll from "./components/SmoothScroll";
import Providers from "./providers/Providers";
import Nav from "./components/Nav";
import Footer from "./components/Footer";
import CartDrawer from "./components/CartDrawer";
import Concierge from "./components/Concierge";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700", "800", "900"],
  style: ["normal", "italic"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Downtown Pizza — Best Pizza in Patna",
  description:
    "Delicious pizza, pasta, burgers, and more at affordable prices. Dine in, takeaway, or order delivery from Downtown Pizza in Patna.",
  keywords: [
    "pizza",
    "pizza patna",
    "downtown pizza",
    "restaurant patna",
    "food delivery",
    "pizza delivery",
    "downtown pizza patna",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${inter.variable} antialiased`}
    >
      <body className="min-h-screen overflow-x-hidden">
        <Providers>
          <SmoothScroll>
            <Nav />
            {children}
            <Footer />
          </SmoothScroll>
          <CartDrawer />
          <Concierge />
        </Providers>
      </body>
    </html>
  );
}
