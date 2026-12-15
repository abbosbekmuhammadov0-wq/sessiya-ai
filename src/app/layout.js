import ThemeProvider from "@/components/theme-provider";
import SessionProvider from "@/components/session-provider";
import "./globals.css";

export const metadata = {
  title: "SessiyaAI",
  description: "SessiyaAI — Talaba va Ustozlar uchun AI Ekotizim.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="uz" suppressHydrationWarning>
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <SessionProvider> {children}</SessionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
