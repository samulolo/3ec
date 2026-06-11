import "./globals.css";

export const metadata = {
  title: "2EC – Soluções em Alumínio e Vidro",
  description:
    "Especialistas em montagem e manutenção de estruturas em alumínio e PVC, substituição de vidro, montagem e reparação de estores. Qualidade e confiança ao seu serviço.",
  keywords: "alumínio, pvc, vidro, estores, manutenção, montagem, estruturas, 2EC",
  openGraph: {
    title: "2EC – Soluções em Alumínio e Vidro",
    description:
      "Especialistas em montagem e manutenção de estruturas em alumínio e PVC, substituição de vidro e reparação de estores.",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt">
      <body>{children}</body>
    </html>
  );
}
