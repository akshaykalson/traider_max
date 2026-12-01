import type { Metadata } from "next";
import "./globals.css";

import { ThemeProvider } from "../components/theme-provider";

export const metadata: Metadata = {
  title: "trAIder Max | Interactive Demo",
  description: "Explore trAIder Max with sample stock analysis and your own temporary watchlist. No account needed.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            {children}
          </ThemeProvider>
      </body>
    </html>
  );
}
