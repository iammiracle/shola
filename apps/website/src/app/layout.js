import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

import { Analytics } from "@vercel/analytics/react";

export const metadata = {
  title:
    "Bargain: AI-Powered Win-Win Negotiation Chatbot for E-Commerce and B2B Sales",
  description:
    "Boost your sales with AI negotiation techniques that create win-win deals for online retailers and customers",
  applicationName: "Bargain",
  keywords: ["negotiation", "chatbot", "e-commerce", "b2b", "sales", "ai"],
  openGraph: {
    title:
      "Bargain: AI-Powered Win-Win Negotiation Chatbot for E-Commerce and B2B Sales",
    description:
      "Boost your sales with AI negotiation techniques that create win-win deals for online retailers and customers",
    url: "https://trybargain.co",
    siteName: "Bargain",
    images: [
      {
        url: "https://ik.imagekit.io/vpmuiyu4v/87e83389-5142-4b74-bdd7-3f37a367a31c.jpeg?updatedAt=1704802174585",
        width: 800,
        height: 600,
      },
    ],
    locale: "en_US",
    type: "website",
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  twitter: {
    card: "summary_large_image",
    title:
      "Bargain: AI-Powered Win-Win Negotiation Chatbot for E-Commerce and B2B Sales",
    description:
      "Boost your sales with AI negotiation techniques that create win-win deals for online retailers and customers",
    images: [
      "https://ik.imagekit.io/vpmuiyu4v/87e83389-5142-4b74-bdd7-3f37a367a31c.jpeg?updatedAt=1704802174585",
    ],
  },
  alternates: {
    canonical: "/",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="canonical" href="https://trybargain.co" />
      </head>
      <body className={inter.className}>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
