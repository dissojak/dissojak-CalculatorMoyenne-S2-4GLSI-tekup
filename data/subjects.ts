export type GradeMode = "single" | "double";

export type Subject = {
  code: string;
  name: string;
  group: string;
  coef: number;
  mode: GradeMode;
};

export const semesterInfo = {
  title: "Second Semester",
  subtitle: "GLSI S2 Moyenne Calculator",
  description:
   "To get the xlsx file , go to your tekup Edx account and export your grades 'Export EXCEL'. Then just upload the file here and let us do the magic for you.",
};

export type Pannier = {
  name: string;
  coef: number;
};

export const groupOrder = [
  "Business Intelligence",
  "Services Web & Frameworks JS",
  "Développement logiciel",
  "Projet",
  "Langues, Communication et Culture d'Entreprise-2",
];

export const panniers: Record<string, Pannier> = {
  "Business Intelligence": { name: "Business Intelligence", coef: 6 },
  "Services Web & Frameworks JS": { name: "Services Web & Frameworks JS", coef: 4 },
  "Développement logiciel": { name: "Développement logiciel", coef: 4 },
  "Projet": { name: "Projet", coef: 3 },
  "Langues, Communication et Culture d'Entreprise-2": {
    name: "Langues, Communication et Culture d'Entreprise-2",
    coef: 3,
  },
};

export const subjects: Subject[] = [
  // Business Intelligence (6)
  { code: "S2-BD", name: "BigData", group: "Business Intelligence", coef: 2, mode: "single" },
  { code: "S2-BI", name: "Business Intelligence", group: "Business Intelligence", coef: 2, mode: "single" },
  { code: "S2-IA", name: "Intelligence artificielle et introduction au machine learning", group: "Business Intelligence", coef: 1, mode: "single" },
  { code: "S2-RO", name: "Recherche opérationnelle", group: "Business Intelligence", coef: 1, mode: "single" },
  
  // Services Web & Frameworks JS (4)
  { code: "S2-ANG", name: "Angular", group: "Services Web & Frameworks JS", coef: 2, mode: "single" },
  { code: "S2-NODE", name: "Node JS", group: "Services Web & Frameworks JS", coef: 1, mode: "single" },
  { code: "S2-WEB", name: "Services Web", group: "Services Web & Frameworks JS", coef: 1, mode: "single" },
  
  // Développement logiciel (4)
  { code: "S2-DM", name: "Développement mobile", group: "Développement logiciel", coef: 2, mode: "single" },
  { code: "S2-NET", name: "Programmation II : Développement .NET", group: "Développement logiciel", coef: 2, mode: "single" },
  
  // Projet (3)
  { code: "S2-DROIT", name: "Droit d'entreprise", group: "Projet", coef: 1, mode: "single" },
  { code: "S2-PROJ", name: "Projet de développement", group: "Projet", coef: 2, mode: "single" },
  
  // Langues, Communication et Culture d'Entreprise-2 (3)
  { code: "S2-ENG", name: "English communication-4", group: "Langues, Communication et Culture d'Entreprise-2", coef: 1, mode: "single" },
  { code: "S2-COM", name: "Technique de communication-4", group: "Langues, Communication et Culture d'Entreprise-2", coef: 1, mode: "single" },
  { code: "S2-FIN", name: "Finance", group: "Langues, Communication et Culture d'Entreprise-2", coef: 1, mode: "single" },
];

export const exampleGrades = Object.fromEntries(
  subjects.map((subject) => [
    subject.code,
    { exam: "", cc1: "", cc2: "", double: subject.mode === "double" },
  ]),
);

