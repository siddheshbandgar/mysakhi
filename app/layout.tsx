import type { Metadata } from "next";
import { AuthProvider } from "@/components/auth-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "MySakhi — Your AI assistant that actually does the work",
  description:
    "A learning rebuild of Sakhi AI: a chat assistant with a Composio execution layer across 200+ apps.",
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
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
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
