export interface Event {
    id?: number;
    titre: string;
    description: string;
    date_debut: string | Date;
    date_fin: string | Date;
    lieu: string;
    capacite: number;
    local: string;
    categorie: string;
    statut: string;
    image?: any;
}