import type { Metadata } from "next";
import { Bricolage_Grotesque, Source_Sans_3 } from "next/font/google";
import { AuthProvider } from "@/components/auth-provider";
import "./globals.css";

// Brand / display voice — distinctive grotesk, not a default system stack.
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-bricolage",
});

// UI + transcript body — designed for long reading at comfortable sizes.
const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-source-sans",
});

export const metadata: Metadata = {
  title: "MySakhi · Get ahead. Just ask.",
  description:
    "Your AI friend for getting ahead: ask in a sentence and it does the errand for you, inside Gmail, Calendar, Notion, Slack, GitHub and 200+ more.",
};

// Resolves the theme before first paint, so the page never renders in the
// wrong one and then corrects itself. Sets data-theme, which globals.css
// turns into a `color-scheme` — the single lever every token reads.
const THEME_BOOTSTRAP = `(function(){try{var t=localStorage.getItem('mysakhi-theme');if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';}document.documentElement.dataset.theme=t;}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${sourceSans.variable} h-full antialiased`}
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
