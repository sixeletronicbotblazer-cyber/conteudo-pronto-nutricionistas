import type { Metadata, Viewport } from "next";
import { DM_Sans, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Conteúdo Pronto para Nutricionistas | Artes, legendas e Stories prontos para editar",
  description:
    "Chega de abrir o Canva sem saber o que postar. Artes e legendas editáveis e roteiros de Stories para nutricionistas, a partir de R$ 19,90, pagamento único.",
  openGraph: {
    title: "Conteúdo Pronto para Nutricionistas",
    description:
      "Artes e legendas editáveis e roteiros de Stories para nutricionistas, a partir de R$ 19,90, pagamento único.",
    type: "website",
    locale: "pt_BR",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0A3B35",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: 'document.documentElement.className+=" js"' }} />
        <link rel="preload" href="assets/feed-1.webp" as="image" />
      </head>
      <body className={`${dmSans.variable} ${plusJakarta.variable}`}>{children}</body>
    </html>
  );
}
