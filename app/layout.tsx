import type { Metadata } from "next";
import { Fraunces } from "next/font/google";
import { AuthProvider } from "@/components/auth-provider";
import "./globals.css";

// The speaking voice. Fraunces is an old-style serif with a soft, slightly
// wonky character — warm and hand-made rather than cold and editorial. It is
// used only for things MySakhi "says"; all chrome stays in the neutral sans.
// Self-hosted at build time by next/font, so no runtime CDN.
const fraunces = Fraunces({
  subsets: ["latin"],
  display: "swap",
  axes: ["SOFT", "WONK", "opsz"],
  variable: "--font-fraunces",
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
      className={`${fraunces.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Must be a parser-executed inline script: next/script's
            beforeInteractive queues into __next_s and runs after the
            framework bundle, which is a frame too late and flashes. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP }} />
      </head>
      <body className="min-h-full flex flex-col bg-canvas">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
