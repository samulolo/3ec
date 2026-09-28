import "./globals.css";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://caixilhoaqui.com";

export const metadata = {
  metadataBase: new URL(SITE_URL),

  title: {
    default: "Caixilhoaqui em Lisboa",
    template: "%s | Caixilhoaqui",
  },

  description:
    "Especialistas em montagem e manutenção de caixilharia em alumínio e PVC, substituição de vidro, montagem e reparação de estores na baixa da banheira e arredores. Orçamento gratuito em 24h.",

  keywords: [
    "alumínio Baixa da banheira",
    "caixilharia alumínio",
    "substituição vidro Lisboa",
    "montagem estores",
    "reparação estores Baixa da banheira",
    "janelas PVC",
    "portas alumínio",
    "Caixilhoaqui alumínio",
    "manutenção caixilharia",
    "vidros duplos Lisboa",
    "montagem de toldos",
  ],

  authors: [{ name: "Caixilhoaqui" }],

  creator: "Caixilhoaqui",
  publisher: "Caixilhoaqui",

  alternates: {
    canonical: SITE_URL,
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  openGraph: {
    type: "website",
    locale: "pt_PT",
    url: SITE_URL,
    siteName: "Caixilhoaqui",
    title: "Caixilhoaqui Baixa da banheira",
    description:
      "Montagem e manutenção de caixilharia em alumínio e PVC, substituição de vidro e reparação de estores. Baixa da banheira e arredores. Orçamento gratuito.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Caixilhoaqui – Lisboa",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Caixilhoaqui em Lisboa",
    description:
      "Montagem, manutenção e reparação de caixilharia em alumínio, PVC, vidro e estores. Orçamento gratuito em 24h.",
    images: ["/og-image.jpg"],
  },

  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-icon.png",
  },

  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": `${SITE_URL}/#business`,
  name: "Caixilhoaqui",
  description:
    "Especialistas em montagem e manutenção de caixilharia em alumínio e PVC, substituição de vidro, montagem e reparação de estores em Lisboa e arredores.",
  url: SITE_URL,
  telephone: "+351922245834",
  email: "geral@caixilhoaqui.pt",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Baixa da banheira",
    addressRegion: "Baixa da banheira",
    addressCountry: "PT",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: 38.7169,
    longitude: -9.1399,
  },
  areaServed: {
    "@type": "GeoCircle",
    geoMidpoint: {
      "@type": "GeoCoordinates",
      latitude: 38.7169,
      longitude: -9.1399,
    },
    geoRadius: "50000",
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "08:00",
      closes: "18:00",
    },
  ],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Serviços Caixilhoaqui",
    itemListElement: [
      {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: "Montagem e manutenção de caixilharia em alumínio e PVC",
        },
      },
      {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: "Substituição de vidro",
        },
      },
      {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: "Montagem de estores",
        },
      },
      {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: "Reparação de estores",
        },
      },
    ],
  },
  sameAs: [],
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-PT">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
