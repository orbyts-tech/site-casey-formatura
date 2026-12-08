import type { Graduate, GraduationEvent } from "../domain/graduation";

export const graduate: Graduate = {
  name: "Casey",
  course: "Psicologia",
  graduationYear: 2027,
  photoUrl: "/images/casey-retrato.jpg",
  gownPhotoUrl: "/images/casey-jornada.jpg",
  giftsWelcomePhotoUrl: "/images/casey-presentes.jpg",
  celebrationPhotoUrl: "/images/casey-celebrando.jpg",
};

export const graduationEvent: GraduationEvent = {
  title: "Formatura da Casey em Psicologia",
  description:
    "Algumas conquistas ficam mais bonitas quando compartilhadas. Celebração às 19h na Party House — Rua Professor Pedro Santa Helena, n° 720, Jardim do Salso. Traje: esporte fino.",
  isoDate: "2027-01-23",
  dateLabel: "23 de janeiro de 2027",
  scheduleNote: "às 19h · Party House · Traje esporte fino",
  details: {
    time: "19h",
    location: "Party House — Rua Professor Pedro Santa Helena, n° 720, Jardim do Salso",
    dressCode: "Esporte fino",
  },
};
