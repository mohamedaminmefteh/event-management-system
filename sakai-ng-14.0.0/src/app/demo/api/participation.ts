export interface Participation {
  id?: number;
  nom_participant: string;
  event: string;
  date_participation: Date | string | null;
  status: string;
  local: string;
  nombreFamille: number;
  employe?: any;
  evenement?: any;
  statut?: string;
  nombre_enfants?: number;
  motif_annulation?: string;
}
