import type { Metadata, Viewport } from "next";
import { Unbounded, Archivo, JetBrains_Mono } from "next/font/google";
import Cursor from "@/components/fx/Cursor";
import "./globals.css";

const display = Unbounded({ variable: "--font-display", subsets: ["latin"], weight: ["300", "400", "500", "600", "700"] });
const body = Archivo({ variable: "--font-body", subsets: ["latin"], axes: ["wdth"] });
const mono = JetBrains_Mono({ variable: "--font-jet", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Boucle — le tuteur IA de votre matière",
  description:
    "Créez en 20 minutes le tuteur IA de votre cours. Vos élèves l'utilisent, vous voyez leurs erreurs, et chaque correctif que vous validez le rend meilleur.",
};

export const viewport: Viewport = { themeColor: "#06070b" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${display.variable} ${body.variable} ${mono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        {children}
        <div className="grain" aria-hidden />
        <Cursor />
      </body>
    </html>
  );
}
