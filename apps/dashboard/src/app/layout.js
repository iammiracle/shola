import { DM_Sans } from "next/font/google";
import "./globals.css";

const inter = DM_Sans({ subsets: ["latin"] });
import { Toaster } from "react-hot-toast";

import NextTopLoader from "nextjs-toploader";

export const metadata = {
  title: "Bargain",
  metadataBase: new URL("https://app.trybargain.co"),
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
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <NextTopLoader color="#ef32a6" showSpinner={false} />
        {children}
        <Toaster />
      </body>
    </html>
  );
}
