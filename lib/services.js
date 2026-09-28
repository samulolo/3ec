// Lista de serviços usada na landing (destaques) e na página /servicos.
import { Hammer, Square, Umbrella } from "lucide-react";

export const SERVICES = [
  {
    title: "Janelas",
    featured: true,
    subtitle: "Alumínio e PVC",
    image: "/services/janela-card.png",
    contain: true,
    description: "Janelas de batente, oscilobatentes e de correr, com vidro duplo e corte térmico para melhor isolamento.",
  },
  {
    title: "Portas",
    featured: true,
    subtitle: "Interiores e exteriores",
    image: "/services/porta-card.jpg",
    contain: true,
    description: "Portas de entrada, de varanda e técnicas em alumínio, com painel ou vidro e ferragens de segurança.",
  },
  {
    title: "Estores",
    featured: true,
    subtitle: "Montagem e reparação",
    image: "/services/estores-card.png",
    contain: true,
    description: "Estores de rolo e de lâminas, manuais ou motorizados. Reparação de fitas, molas, enroladores e lâminas.",
  },
  {
    title: "Substituição de vidro",
    subtitle: "Vidro simples, duplo e laminado",
    icon: Square,
    image: "/portfolio/fachada-vidro-aluminio.jpg",
    description: "Substituição de vidros partidos ou degradados, espelhos e vidro decorativo, com trabalho rápido e limpo.",
  },
  {
    title: "Manutenção e afinação",
    subtitle: "Caixilharia existente",
    icon: Hammer,
    image: "/services/aluminio.jpg",
    description: "Afinação de caixilharia, substituição de vedantes e ferragens, e correção de infiltrações em janelas e portas.",
  },
  {
    title: "Toldos",
    subtitle: "Montagem",
    icon: Umbrella,
    image: "/services/toldo.png",
    contain: true,
    description: "Montagem de toldos para varandas, esplanadas e montras, com estrutura em alumínio e lona à medida.",
  },
];
