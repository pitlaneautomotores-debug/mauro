import type { Metadata, Viewport } from "next";
import "./globals.css";
import AuthGate from "@/components/auth-gate";
export const metadata: Metadata = { title: "Mauro — Sistema personal", description: "Tu espacio para organizar proyectos, tiempo y evolución.", applicationName: "Mauro", appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "Mauro" }, manifest: "/manifest.webmanifest" };
export const viewport: Viewport = { themeColor: "#0b0b0c", width: "device-width", initialScale: 1, maximumScale: 1 };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="es"><body><AuthGate>{children}</AuthGate></body></html>; }
