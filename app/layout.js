import "./globals.css";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://2ec.pt";

export const metadata = {
  metadataBase: new URL(SITE_URL),

  title: {
    default: "2EC – Alumínio, Vidro e Estores em Lisboa",
    template: "%s | 2EC Alumínio, Vidro e Estores",
  },

  description:
    "Especialistas em montagem e manutenção de caixilharia em alumínio e PVC, substituição de vidro, montagem e reparação de estores em Lisboa e arredores. Orçamento gratuito em 24h.",

  keywords: [
    "alumínio Lisboa",
    "caixilharia alumínio",
    "substituição vidro Lisboa",
    "montagem estores",
    "reparação estores Lisboa",
    "janelas PVC",
    "portas alumínio",
    "2EC alumínio",
    "manutenção caixilharia",
    "vidros duplos Lisboa",
  ],

  authors: [{ name: "2EC Alumínio, Vidro e Estores" }],

  creator: "2EC",
  publisher: "2EC",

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
    siteName: "2EC Alumínio, Vidro e Estores",
    title: "2EC – Alumínio, Vidro e Estores em Lisboa",
    description:
      "Montagem e manutenção de caixilharia em alumínio e PVC, substituição de vidro e reparação de estores. Lisboa e arredores. Orçamento gratuito.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "2EC Alumínio, Vidro e Estores – Lisboa",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "2EC – Alumínio, Vidro e Estores em Lisboa",
    description:
      "Montagem, manutenção e reparação de caixilharia em alumínio, PVC, vidro e estores. Orçamento gratuito em 24h.",
    images: ["/og-image.jpg"],
  },

  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },

  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": `${SITE_URL}/#business`,
  name: "2EC Alumínio, Vidro e Estores",
  description:
    "Especialistas em montagem e manutenção de caixilharia em alumínio e PVC, substituição de vidro, montagem e reparação de estores em Lisboa e arredores.",
  url: SITE_URL,
  telephone: "+351926422959",
  email: "geral@2ec.pt",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Lisboa",
    addressRegion: "Lisboa",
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
    name: "Serviços 2EC",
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
