import type { Metadata } from "next";
import { AuthProvider } from "@/components/auth-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "MySakhi — Your AI assistant that actually does the work",
  description:
    "A learning rebuild of Sakhi AI: a chat assistant with a Composio execution layer across 200+ apps.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col bg-zinc-950">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
