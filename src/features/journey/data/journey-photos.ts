import type { JourneyPhoto } from "../domain/journey-photo";
import amigasCanecas from "../assets/amigas-canecas.jpg";
import amizadePsicologia from "../assets/amizade-psicologia.jpg";
import canudoPsicologia from "../assets/canudo-psicologia.jpg";
import convite from "../assets/convite-paraninfa-corredor.jpg";
import estudioBeca from "../assets/estudio-beca.jpg";
import familiaFormatura from "../assets/familia-formatura.jpg";
import orgulhosaCanudo from "../assets/orgulhosa-canudo.jpg";
import paraninfaAceitou from "../assets/paraninfa-aceitou.jpg";
import primeiraBeca from "../assets/primeira-beca.jpg";
import turmaBecaEscadaria from "../assets/turma-beca-escadaria.jpg";
import turmaLegado from "../assets/turma-legado.jpg";

export const journeyPhotos: readonly JourneyPhoto[] = [
  {
    id: "canudo",
    image: canudoPsicologia,
    alt: "Mãos da Casey segurando o canudo verde com o símbolo da Psicologia bordado em dourado",
    caption: "Anos de dedicação guardados em um canudo.",
  },
  {
    id: "amizade",
    image: amizadePsicologia,
    alt: "Casey sorrindo abraçada a uma colega de turma, as duas com camisetas da Psicologia",
    caption: "As amizades que a Psicologia me deu.",
  },
  {
    id: "amigas-canecas",
    image: amigasCanecas,
    alt: "Casey e duas amigas sorrindo em uma festa, segurando canecas verdes da Psicologia",
    caption: "Noites que viraram memória.",
  },
  {
    id: "convite-paraninfa",
    image: convite,
    alt: "Turma caminhando animada pelo corredor da faculdade com o cartaz “Aceita ser nossa paraninfa?”",
    caption: "O dia em que fomos convidar nossa paraninfa.",
  },
  {
    id: "paraninfa",
    image: paraninfaAceitou,
    alt: "Casey ao lado da paraninfa, que usa faixa e tiara, segurando o cartaz do convite e um buquê de flores",
    caption: "Ela aceitou! Nossa paraninfa.",
    objectPosition: "50% 40%",
  },
  {
    id: "turma-legado",
    image: turmaLegado,
    alt: "Turma reunida na escadaria com colares coloridos segurando o cartaz “Legado 2026/2”",
    caption: "Legado 2026/2 — a turma que caminhou comigo.",
  },
  {
    id: "turma-beca",
    image: turmaBecaEscadaria,
    alt: "Turma de formandos em becas pretas com faixa verde posando nas escadas de um prédio clássico",
    caption: "A turma completa, de beca.",
  },
  {
    id: "primeira-beca",
    image: primeiraBeca,
    alt: "Casey sorrindo vestida com a beca de formatura preta e verde, segurando o canudo",
    caption: "Vestindo a beca pela primeira vez.",
    objectPosition: "50% 35%",
  },
  {
    id: "estudio-beca",
    image: estudioBeca,
    alt: "Retrato de estúdio da Casey de corpo inteiro com beca preta e verde, segurando o capelo com plumas",
    caption: "O retrato que marca o grande dia.",
    objectPosition: "50% 20%",
  },
  {
    id: "orgulhosa-canudo",
    image: orgulhosaCanudo,
    alt: "Casey de olhos fechados sorrindo com o capelo de plumas e o canudo de Psicologia",
    caption: "Orgulhosa do caminho percorrido.",
    objectPosition: "50% 30%",
  },
  {
    id: "familia-formatura",
    image: familiaFormatura,
    alt: "Casey de beca e capelo ao centro, cercada pela família em um jardim",
    caption: "A família que sustentou cada passo.",
  },
];
