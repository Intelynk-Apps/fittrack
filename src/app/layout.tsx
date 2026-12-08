import "@fontsource-variable/big-shoulders-display";
import "@fontsource-variable/manrope";
import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { AuthGate, AuthProvider, SignedIn, UserMenu } from "@/components/auth/auth-provider";
import { Nav } from "@/components/nav";
import { ThemeToggle } from "@/components/theme";
import { Toaster } from "@/components/toast";
import { THEME_BOOT_SCRIPT } from "@/lib/theme";
import "./globals.css";

export const metadata: Metadata = {
  title: "FitTrack",
  description: "Seguimiento rápido de dieta, calorías y ejercicio",
};

export const viewport: Viewport = { themeColor: "#1b1f26", width: "device-width", initialScale: 1 };

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const supabaseWs = supabaseUrl.replace(/^https:/, "wss:");

/**
 * GitHub Pages no permite cabeceras propias, así que la política de seguridad va
 * como <meta>. Next exporta scripts en línea, por eso script-src necesita
 * 'unsafe-inline'; lo importante es que la página solo pueda hablar con Supabase
 * y Open Food Facts y cargar imágenes de ahí.
 */
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://images.openfoodfacts.org https://static.openfoodfacts.org",
  "font-src 'self' data:",
  `connect-src 'self' ${supabaseUrl} ${supabaseWs} https://search.openfoodfacts.org https://mx.openfoodfacts.org`,
  "worker-src 'self' blob:",
  "object-src 'none'",
  "frame-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-MX" suppressHydrationWarning>
      <head>
        {process.env.NODE_ENV === "production" && <meta httpEquiv="Content-Security-Policy" content={CSP} />}
        <meta name="referrer" content="strict-origin-when-cross-origin" />
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
      </head>
      <body className="min-h-dvh bg-canvas font-sans text-ink antialiased">
        <a href="#contenido" className="sr-only z-50 rounded-lg bg-gold px-3 py-2 text-on-gold focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
          Saltar al contenido
        </a>
        <AuthProvider>
        <header className="sticky top-0 z-40 border-b border-chrome-line bg-chrome pt-[env(safe-area-inset-top)]">
          <div className="mx-auto flex h-14 max-w-3xl items-center justify-between gap-3 px-4">
            {/* En la pantalla de entrada la marca grande ya está en la página. */}
            <SignedIn>
              <Link href="/" className="font-display text-[26px] leading-none font-bold tracking-wide text-chrome-gold" translate="no">
                FitTrack
              </Link>
              <div className="hidden sm:block"><Nav /></div>
            </SignedIn>
            <div className="ml-auto flex items-center gap-1">
              <ThemeToggle />
              <UserMenu />
            </div>
          </div>
        </header>
        <AuthGate>
          <main id="contenido" className="mx-auto max-w-3xl space-y-4 px-4 pt-5 pb-28 sm:pb-12">{children}</main>
          <div className="sm:hidden"><Nav /></div>
        </AuthGate>
        </AuthProvider>
        <Toaster />
      </body>
    </html>
  );
}
