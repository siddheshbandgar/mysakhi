import type { Metadata } from "next";
import { Figtree, Fraunces } from "next/font/google";
import { AuthProvider } from "@/components/auth-provider";
import "./globals.css";

// Display voice — a slightly wonky optical serif. Reads as a letter,
// not as a SaaS wordmark.
const fraunces = Fraunces({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-fraunces",
});

// UI + transcripts — warm grotesque, not Inter/Geist.
const figtree = Figtree({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-figtree",
});

export const metadata: Metadata = {
  title: "MySakhi · A companion who does the errand",
  description:
    "Sakhi means companion. Ask in a sentence and it does the work inside Gmail, Calendar, Notion, Slack, GitHub and 200+ more.",
};

// Resolves theme before first paint. Valid ids: dark|light|ocean|ink|stone|dawn.
// Also sets data-mode (light|dark) for chrome that only cares about contrast.
const THEME_BOOTSTRAP = `(function(){try{var ids={dark:1,light:1,ocean:1,ink:1,stone:1,dawn:1};var modes={dark:"dark",light:"light",ocean:"dark",ink:"dark",stone:"light",dawn:"light"};var t=localStorage.getItem("mysakhi-theme");if(!ids[t]){t=window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";}document.documentElement.dataset.theme=t;document.documentElement.dataset.mode=modes[t]||"dark";}catch(e){document.documentElement.dataset.theme="dark";document.documentElement.dataset.mode="dark";}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${figtree.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Must be a parser-executed inline script: next/script's
            beforeInteractive queues into __next_s and runs after the
            framework bundle, which is a frame too late and flashes. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP }} />
      </head>
      <body className="min-h-full flex flex-col bg-canvas font-sans">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
