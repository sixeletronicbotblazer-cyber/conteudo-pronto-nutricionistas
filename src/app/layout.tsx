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
        {/* Meta Pixel 900080772936894 — código-base oficial (roda uma vez por carregamento real da página, fora do ciclo de renderização do React) */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','900080772936894');fbq('track','PageView');fbq('track','ViewContent',{content_name:'Conteúdo Pronto para Nutricionistas',content_category:'Produto digital | Templates para nutricionistas',content_ids:['conteudo_pronto_nutricionistas'],content_type:'product'});",
          }}
        />
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            alt=""
            src="https://www.facebook.com/tr?id=900080772936894&ev=PageView&noscript=1"
          />
        </noscript>
        <link rel="preload" href="assets/feed-1.webp" as="image" />
      </head>
      <body className={`${dmSans.variable} ${plusJakarta.variable}`}>{children}</body>
    </html>
  );
}
