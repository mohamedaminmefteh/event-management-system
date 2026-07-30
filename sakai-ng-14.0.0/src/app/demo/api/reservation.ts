export interface Reservation {
  prenom: string;
  famille: string;
  departement: string;
  local: string;
  avecFamille: boolean;
  prenomPartenaire: string;
  partenaire: string;
  cin: string;
  cinPartenaire: string;
  nombreEnfants: number;
  agesEnfants: number[];
  statut: string;
  nomPartenaire: string; // Assurez-vous que ces propriétés sont bien définies ici
  raisonAnnulation: string;
}
