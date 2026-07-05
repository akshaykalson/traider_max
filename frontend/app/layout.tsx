import type { Metadata } from "next";
import "./globals.css";

import { ThemeProvider } from "../components/theme-provider";
import { AuthProvider } from "../lib/AuthContext";

export const metadata: Metadata = {
  title: "trAIder",
  description: "AI-powered Stock Dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        <AuthProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            {children}
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
