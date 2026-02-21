import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";
import NavBar from "@/components/ui/NavBar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "HealthPass - Registro QR & Biometría",
  description: "Sistema de gestión de asistencia para el sector salud",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className={`${inter.className} min-h-screen flex flex-col`} suppressHydrationWarning>
        <AuthProvider>
          <NavBar />
          <main className="flex-grow">
            {children}
          </main>
          <footer className="py-8 bg-white border-t border-secondary/20 text-center text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} HealthPass System. Diseño Limpio para el Sector Salud.
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
