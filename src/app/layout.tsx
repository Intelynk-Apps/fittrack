import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { AuthGate, UserMenu } from "@/components/auth/auth-provider";
import { Nav } from "@/components/nav";
import { Toaster } from "@/components/toast";
import "./globals.css";

export const metadata: Metadata = {
  title: "FitTrack",
  description: "Seguimiento rápido de dieta, calorías y ejercicio",
};

export const viewport: Viewport = { themeColor: "#059669", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-MX">
      <body className="min-h-dvh bg-slate-50 text-slate-900 antialiased">
        <AuthGate>
          <header className="border-b border-slate-200 bg-white">
            <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-4 py-2">
              <Link href="/" className="text-lg font-extrabold tracking-tight text-emerald-700">FitTrack</Link>
              <div className="hidden sm:block"><Nav /></div>
              <UserMenu />
            </div>
          </header>
          <main className="mx-auto max-w-3xl space-y-4 px-4 pt-4 pb-24 sm:pb-10">{children}</main>
          <div className="sm:hidden"><Nav /></div>
        </AuthGate>
        <Toaster />
      </body>
    </html>
  );
}
