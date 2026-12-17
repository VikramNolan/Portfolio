import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import Cord from "@/components/Cord";
import SmoothScroll from "@/components/SmoothScroll";
import { profile } from "@/lib/content";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://vikram-portfolio.vercel.app";

const siteTitle = "Vikram S — Data Science & ML Professional";
const siteDescription =
  "Portfolio of Vikram S, a Data Science and Machine Learning professional building end-to-end ML and Generative AI applications — RAG pipelines, LLM applications, deep learning and model deployment.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteTitle,
    template: "%s | Vikram S",
  },
  description: siteDescription,
  keywords: [
    "Vikram S",
    "Data Scientist",
    "Machine Learning Engineer",
    "Generative AI",
    "RAG",
    "LLM",
    "Deep Learning",
    "NLP",
    "Python",
    "TensorFlow",
    "LangChain",
    "Tamil Nadu",
    "India",
  ],
  authors: [{ name: "Vikram S", url: profile.github }],
  creator: "Vikram S",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Vikram S — Portfolio",
    title: siteTitle,
    description: siteDescription,
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#16120e" },
    { media: "(prefers-color-scheme: light)", color: "#efe5d3" },
  ],
  colorScheme: "dark light",
};

// Runs before first paint: applies the saved theme and skips the intro for
// visitors who have already seen it in this session.
const themeScript = `(function(){try{var t=localStorage.getItem("vikram-theme");if(t!=="light"&&t!=="dark"){t="dark"}document.documentElement.dataset.theme=t;if(sessionStorage.getItem("vikram-intro")==="1"){document.documentElement.dataset.intro="seen"}}catch(e){document.documentElement.dataset.theme="dark"}})();`;

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Vikram S",
  url: siteUrl,
  jobTitle: "Data Science & Machine Learning Professional",
  email: `mailto:${profile.email}`,
  description:
    "Data Science and Machine Learning professional building end-to-end ML and Generative AI applications.",
  address: {
    "@type": "PostalAddress",
    addressRegion: "Tamil Nadu",
    addressCountry: "IN",
  },
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "Madurai Kamaraj University",
  },
  worksFor: {
    "@type": "Organization",
    name: "Open to full-time Data Science / ML roles",
  },
  sameAs: [profile.github, profile.linkedin],
  knowsAbout: [
    "Machine Learning",
    "Deep Learning",
    "Generative AI",
    "Retrieval-Augmented Generation",
    "Natural Language Processing",
    "Python",
    "TensorFlow",
    "PyTorch",
    "LangChain",
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <SmoothScroll />
        <SiteHeader />
        <Cord />
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
      </body>
    </html>
  );
}
