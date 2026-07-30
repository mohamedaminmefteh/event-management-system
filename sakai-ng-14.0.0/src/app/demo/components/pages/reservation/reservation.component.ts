import { HttpErrorResponse, HttpClient } from '@angular/common/http';
import { Component, ViewChild } from '@angular/core';
import { NgForm } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { Reservation } from 'src/app/demo/api/reservation';
import { EventService } from 'src/app/demo/service/event.service';
import { FeedbackService } from 'src/app/feedback.service';
import { KeycloakSecurityService } from 'src/app/services/keycloak-security.service';
interface TimelineActivity {
  time: string;
  activity: string;
}

interface TimelineEvent {
  title: string;
  location: string;
  date: string;
  duration?: string;
  timeline: TimelineActivity[];
}

@Component({
  selector: 'app-reservation',
  templateUrl: './reservation.component.html',
    providers: [MessageService]

})
export class ReservationComponent {
    userName: string | undefined;

    constructor(
          private eventService: EventService,
          private messageService: MessageService,
          private securityService: KeycloakSecurityService,
          private http: HttpClient,
          private feedbackService: FeedbackService

      ) {}
  @ViewChild('reservationForm') reservationForm!: NgForm;

   items = [
    { label: 'Home', url: '/' },
    { label: 'Reservation', url: '/reservation' },
  ];

  valSwitch: boolean = false;
  confirmSaveDialog: boolean = false;

  planningVisible: boolean = false;
  planningEvent: any = null;

  displayTimelineDialog: boolean = false;
  reservationDialogVisible: boolean = false;

  modifierDialogVisible: boolean = false;
  modificationEnfants: boolean = false;
  modificationPartenaire: boolean = false;
  modificationAnnulation: boolean = false;
  evenementsComplets: number[] = [];
      photoUploadDialogVisible: boolean = false;
    uploadedImages: any[] = [];
  maReservation: any = null; // Réservation actuelle de l'utilisateur


  mesEvenementIdsReserves: number[] = [];

  get currentUserId(): number {
    return Number(localStorage.getItem('employeId'));
  }
  voirPlanning(event: any) {
    this.planningEvent = event;
    this.planningVisible = true;
  }

  evenements :any []= [];
  evenement: any = null;
    galleriaResponsiveOptions = [
        { breakpoint: '1024px', numVisible: 5 },
        { breakpoint: '768px', numVisible: 3 },
        { breakpoint: '560px', numVisible: 1 }
    ];


  eventDialogVisible: boolean = false;

  isEdit: boolean = false;
  eventData: any = {};
  selectedEvent: any = null;

  statutOptions: any[] = [
    { label: 'Confirmée', value: 'CONFIRMEE' },
    { label: 'Réserver', value: 'RESERVER' }
  ];

  reservationData: any = this.getEmptyReservation();

    ngOnInit() {
    this.loadEvents();
    this.loadUserName();
    this.loadEvenementsComplets();
    this.loadMesReservations();
  }

  getEmptyReservation(): Reservation {
    return {
        prenom: this.reservationData?.prenom || '',
        famille: this.reservationData?.famille || '',
  departement: '',
  local: '',
  avecFamille: false,
  prenomPartenaire: '',
  partenaire: '',
  cin: '',
  cinPartenaire: '',
  nombreEnfants: 0,
  agesEnfants: [],
  statut: '',
  nomPartenaire: '',
  raisonAnnulation: ''
};
  }

  ouvrirDialog() {
    this.eventData = {};
    this.isEdit = false;
    this.eventDialogVisible = true;
  }

  modifier(event: any) {
    this.eventData = { ...event };
    this.isEdit = true;
    this.eventDialogVisible = true;
  }

  supprimer(event: any) {
    if (confirm(`Supprimer "${event.titre}" ?`)) {
      this.evenements = this.evenements?.filter(e => e.id !== event.id);
    }
  }

  sauvegarderEvent() {
    if (this.isEdit) {
      this.evenements = this.evenements?.map(e => e.id === this.eventData.id ? this.eventData : e);
    } else {
      this.eventData.id = new Date().getTime();
      this.evenements.push(this.eventData);
    }
    this.eventDialogVisible = false;
  }

  reserver(event: any) {
    this.reservationData = { ...event }; 

    this.evenement = event; // Assurez-vous que 'evenement' est défini dans votre composant

      const [prenom, ...reste] = (this.userName ?? '').split(' ');

        // Mettre à jour les données de réservation
        this.reservationData.prenom = prenom;
        this.reservationData.famille = reste.join(' ');


    this.reservationDialogVisible = true;
  
    // Simule une réservation effectuée (à remplacer par votre logique réelle)
    event.dejaReserve = true;
  }
  
  modifierReservation(event: any) {
    this.reservationData = { ...event };
    this.reservationDialogVisible = true;
  }
  

  resetFamilleFields() {
    if (!this.reservationData.avecFamille) {
      this.reservationData.prenomPartenaire = '';
      this.reservationData.partenaire = '';
      this.reservationData.cinPartenaire = '';
      this.reservationData.nombreEnfants = 0;
      this.reservationData.agesEnfants = [];
    }
  }

  mettreAJourAges() {
    const nombre = this.reservationData.nombreEnfants || 0;
    this.reservationData.agesEnfants = Array.from(
      { length: nombre },
      (_, i) => this.reservationData.agesEnfants[i] ?? null
    );
  }

  fermerReservation() {
    this.reservationDialogVisible = false;
    this.reservationData = this.getEmptyReservation();
  }

  annulerDialog() {
    this.eventDialogVisible = false;
  }

  onFilter(dv: any, event: any) {
    dv.filter(event.target.value);
  }

  getActions(event: any): any[] {
    return [
      {
        label: 'Modifier',
        icon: 'pi pi-pencil',
        command: () => this.modifier(event)
      },
      {
        label: 'Supprimer',
        icon: 'pi pi-trash',
        command: () => this.supprimer(event)
      },
      {
        label: 'Voir planning',
        icon: 'pi pi-calendar',
        command: () => {
          this.showTimeline(event);
        }
      }
    ];
  }

  ajouterEnfant() {
    if (!this.reservationData.agesEnfants) {
      this.reservationData.agesEnfants = [];
    }
    this.reservationData.agesEnfants.push(0);
    this.reservationData.nombreEnfants = this.reservationData.agesEnfants.length;
  }

  supprimerEnfant(index: number) {
    this.reservationData.agesEnfants.splice(index, 1);
    this.reservationData.nombreEnfants = this.reservationData.agesEnfants.length;
  }

  onSwitchChange(event: any) {
    console.log("Valeur du switch: ", event.value);
    this.valSwitch = event.value;
  }

  resetForm() {
    throw new Error('Method not implemented.');
  }

  annulerReservation() {
    this.reservationDialogVisible = false;
    this.reservationData = this.getEmptyReservation();
  }

  confirmerReservation() {
    if (this.reservationForm.valid) {
      this.confirmSaveDialog = true;
    } else {
      Object.keys(this.reservationForm.controls).forEach(key => {
        this.reservationForm.controls[key].markAsTouched();
      });
    }
  }

  validerEnregistrement() {
    console.log("✅ Réservation confirmée pour :", this.selectedEvent?.titre);
    console.log("📝 Données :", this.reservationData);

    this.confirmSaveDialog = false;
    this.reservationDialogVisible = false;

    this.reservationData = this.getEmptyReservation();
  }

  showTimelineDialog: boolean = false;

  timelineEvent: any = null;

  showTimeline(eventData: any) {
    this.timelineEvent = {
      title: eventData.titre,
      location: eventData.lieu,
      date: this.formatDate(eventData.date_debut),
      duration: this.calculateDuration(eventData.date_debut, eventData.date_fin),
      timeline: eventData.activites.map((a: any) => ({
        time: `${a.heure_debut.substring(0, 5)} - ${a.heure_fin.substring(0, 5)}`,
        activity: a.details
      }))
    };
    this.showTimelineDialog = true;
  }
  
  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  calculateDuration(start: string, end: string): string {
    const s = new Date(start);
    const e = new Date(end);
    const diff = Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60));
    return `${diff}h`;
  }
  

  hideTimeline() {
    this.showTimelineDialog = false;
    this.timelineEvent = null;
  }

// Ajoutez en haut de la classe (après les imports)
annulationDialogVisible: boolean = false;
motifAnnulation: string = '';
evenementAModifier: any = null;

// Méthodes pour gérer les actions
ouvrirModifierDialog(event: any): void {
  this.evenementAModifier = event;
  console.log("Ouvrir le dialogue de modification pour l'événement :", this.evenementAModifier);
  const maReservation = this.getReservationForCurrentUser(event);

  if (maReservation) {
    this.reservationData = { ...maReservation }; // Copie pour édition

    // Normalize ages_enfants
    if (!this.reservationData.ages_enfants) {
      this.reservationData.ages_enfants = [];
    } else if (typeof this.reservationData.ages_enfants === 'string') {
      try {
        this.reservationData.ages_enfants = JSON.parse(this.reservationData.ages_enfants);
      } catch (e) {
        this.reservationData.ages_enfants = [];
      }
    }

    // Sync camelCase for any other parts of the frontend that might use them
    this.reservationData.prenomPartenaire = this.reservationData.prenom_partenaire || '';
    this.reservationData.nomPartenaire = this.reservationData.nom_partenaire || '';
    this.reservationData.cinPartenaire = this.reservationData.cin_partenaire || '';
    this.reservationData.nombreEnfants = this.reservationData.nombre_enfants || 0;
    this.reservationData.agesEnfants = this.reservationData.ages_enfants;
  }

  this.modifierDialogVisible = true;
}

mettreAJourAgesModif(): void {
  const nombre = this.reservationData.nombre_enfants || 0;
  if (!this.reservationData.ages_enfants) {
    this.reservationData.ages_enfants = [];
  }
  this.reservationData.ages_enfants = Array.from(
    { length: nombre },
    (_, i) => this.reservationData.ages_enfants[i] ?? null
  );
}

ajouterEnfantModif(): void {
  if (!this.reservationData.ages_enfants) {
    this.reservationData.ages_enfants = [];
  }
  this.reservationData.ages_enfants.push(0);
  this.reservationData.nombre_enfants = this.reservationData.ages_enfants.length;
}

supprimerEnfantModif(index: number): void {
  if (this.reservationData.ages_enfants) {
    this.reservationData.ages_enfants.splice(index, 1);
    this.reservationData.nombre_enfants = this.reservationData.ages_enfants.length;
  }
}



ouvrirAnnulationDialogDepuisModifier(): void {
  this.modifierDialogVisible = false;
  this.annulationDialogVisible = true;
}


avisDialogVisible: boolean = false;
selectedAvisEvent: any = null;
avis = {
  commentaire: '',
  note: 0
};
ouvrirDialogAvis(event: any) {
  this.selectedAvisEvent = event;
  console.log("Ouvrir le dialogue d'avis pour l'événement :", this.selectedAvisEvent);
  this.avis = {
    commentaire: '',
    note: 0
  };
  this.avisDialogVisible = true;
}

envoyerAvis() {
  console.log("🗣️ Avis soumis pour :", this.selectedAvisEvent?.titre);
  console.log("⭐ Note :", this.avis.note);
  console.log("📝 Commentaire :", this.avis.commentaire);

  // Simuler une sauvegarde ou envoyer à l'API ici

  this.avisDialogVisible = false;
  this.selectedAvisEvent = null;
}
displayDialog: boolean = false;

// Méthode pour confirmer la réservation
onConfirm() {
  console.log("Réservation confirmée");
  // Ajoutez ici la logique de confirmation
  this.displayDialog = false; // Masquer le dialogue après confirmation
}

// Méthode pour annuler la réservation
onCancel() {
  console.log("Réservation annulée");
  // Ajoutez ici la logique d'annulation
  this.displayDialog = false; // Masquer le dialogue après annulation
}

  // Données du formulaire d'avis
  avisData = {
    rating: 0,
    commentaire: '',
    evenement_id: null,
    employe_id : localStorage.getItem('employeId') // ID de l'événement pour lequel l'avis est donné
  };

  // Pour gérer le formulaire (soumission, validation...)
  avisForm = {
    submitted: false
  };

  // Ouvrir la boîte de dialogue d'avis
  ouvrirAvisDialog(event: any) {
    console.log("Ouvrir le dialogue d'avis pour l'événement :", event);

    this.selectedAvisEvent = event;
    this.avisDialogVisible = true;
    this.avisData = {
      rating: 0,
      commentaire: '',
      evenement_id: this.selectedAvisEvent.id,
      employe_id : localStorage.getItem('employeId')
    };
    this.avisForm.submitted = false;
  }

  // Fermer la boîte de dialogue d'avis
  fermerAvisDialog() {
    this.avisDialogVisible = false;
  }

  // Soumettre l'avis (à adapter selon votre logique backend ou locale)
 soumettreAvis() {
  this.avisForm.submitted = true;

  if (this.avisData.rating && this.avisData.commentaire) {
    this.feedbackService.submitFeedback(this.avisData).subscribe({
      next: (response) => {
        this.messageService.add({
          severity: 'success',
          summary: 'Merci !',
          detail: response.message || 'Votre avis a été soumis avec succès.'
        });
        this.fermerAvisDialog();
        this.loadEvents();
      },
      error: (err) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: err.error?.message || 'Erreur lors de la soumission de l\'avis.'
        });
      }
    });
  } else {
    this.messageService.add({
      severity: 'warn',
      summary: 'Formulaire incomplet',
      detail: 'Veuillez remplir tous les champs requis.'
    });
  }
}

// Ouvrir le dialogue de modification
  openModificationDialog() {
    this.modifierDialogVisible = true;
  }

  // Modifier le nombre d'enfants
  modifierNombreEnfants() {
    this.modificationEnfants = true;
    this.modificationPartenaire = false;
    this.modificationAnnulation = false;
  }

  // Modifier les informations du partenaire
  modifierPartenaire() {
    this.modificationPartenaire = true;
    this.modificationEnfants = false;
    this.modificationAnnulation = false;
  }

  // Ouvrir le champ d'annulation
  ouvrirAnnulationDialog() {
    this.modificationAnnulation = true;
    this.modificationEnfants = false;
    this.modificationPartenaire = false;
  }

  // Confirmer la modification (enfants ou partenaire)
  confirmerModificationOld(type: string) {
    if (type === 'enfants') {
      console.log('Modification nombre d\'enfants:', this.reservationData.nombreEnfants);
    } else if (type === 'partenaire') {
      console.log('Modification partenaire:', this.reservationData.prenomPartenaire, this.reservationData.nomPartenaire, this.reservationData.cinPartenaire);
    }
    this.modificationEnfants = false;
    this.modificationPartenaire = false;
  }

  // Confirmer l'annulation
  confirmerAnnulation() {
    console.log('Annulation raison:', this.reservationData.raisonAnnulation);
    const body = {
      evenement_id: this.evenementAModifier?.id,
      employe_id: localStorage.getItem('employeId'),
      motif:this.reservationData.raisonAnnulation
    };

    this.http.put('http://localhost:8000/api/reservations/annuler', body)
      .subscribe({
        next: (response) => {
          console.log('Réservation annulée', response);
        },
        error: (error) => {
          console.error('Erreur lors de l\'annulation', error);
        }
      });
  
    this.modificationAnnulation = false;
  }

   loadEvents(): void {
          this.eventService.getEvents().subscribe({
              next: (data:any) => {
                  this.evenements = data;
                  console.log('Événements chargés:', data);
              },
              error: (err: HttpErrorResponse) => {
                  console.error('Erreur lors du chargement:', err);
                  this.messageService.add({ 
                      severity: 'error', 
                      summary: 'Erreur', 
                      detail: 'Échec du chargement des événements', 
                      life: 3000 
                  });
              }
          });
      }

       private loadUserName() {
        this.userName = this.securityService.getUserName();
        console.log('Nom utilisateur:', this.userName);
    if (this.userName) {
        // Supposons que le nom est sous la forme "Prénom Nom"
        const [prenom, ...reste] = this.userName.split(' ');

        // Mettre à jour les données de réservation
        this.reservationData.prenom = prenom;
        this.reservationData.famille = reste.join(' ');

        console.log('Données de réservation mises à jour:', this.reservationData);
    }

        // Si userName est undefined, essayer de recharger plus tard
        if (!this.userName) {
            setTimeout(() => {
                this.userName = this.securityService.getUserName();
                console.log('Nom utilisateur (retry):', this.userName);
            }, 1000);
        }
    }

    enregistrer() {
    // Prépare le payload selon les attentes du backend Laravel
    const payload = {
        evenement_id: this.evenement.id,
        employe_id: this.currentUserId, // Assure-toi d’avoir l’ID de l’employé connecté
        avec_famille: this.reservationData.avecFamille,
        cin_partenaire: this.reservationData.cin,
        prenom_partenaire: this.reservationData.prenomPartenaire,
        nom_partenaire: this.reservationData.partenaire,
        nombre_enfants: this.reservationData.nombreEnfants,
        ages_enfants: this.reservationData.agesEnfants,
        statut: this.reservationData.statut
    };

    this.http.post('http://localhost:8000/api/reservations/reserver', payload).subscribe({
        next: (response: any) => {
            this.messageService.add({
                severity: 'success',
                summary: 'Succès',
                detail: response.message || 'Réservation effectuée avec succès.'
            });
            this.reservationDialogVisible = false;
            this.loadMesReservations();
            this.loadEvents();
        },
        error: (err: HttpErrorResponse) => {
            let detail = 'Une erreur est survenue.';
            if (err.status === 409) {
                detail = 'Vous avez déjà réservé cet événement.';
            } else if (err.status === 403) {
                detail = 'Capacité maximale atteinte pour cet événement.';
            } else if (err.error && err.error.message) {
                detail = err.error.message;
            }
            this.messageService.add({
                severity: 'error',
                summary: 'Erreur',
                detail
            });
        }
    });
}
loadMesReservations(): void {
  const employeId = localStorage.getItem('employeId');
  if (!employeId) {
    setTimeout(() => this.loadMesReservations(), 500);
    return;
  }

  this.http.get<any[]>('http://localhost:8000/api/reservations', {
    params: { include_closed_events: 'true' }
  }).subscribe({
    next: (data) => {
      this.mesEvenementIdsReserves = data
        .filter((r: any) =>
          Number(r.employe_id) === Number(employeId) &&
          r.statut !== 'ANNULEE'
        )
        .map((r: any) => Number(r.evenement_id ?? r.evenement?.id));
    },
    error: () => {
      this.mesEvenementIdsReserves = [];
    }
  });
}

hasReservation(event: any): boolean {
  const userId = this.currentUserId;
  if (!userId) return false;

  if (this.mesEvenementIdsReserves.includes(Number(event.id))) {
    return true;
  }

  if (!event.reservations || !Array.isArray(event.reservations)) {
    return false;
  }

  return event.reservations.some((r: any) =>
    Number(r.employe_id) === userId && r.statut !== 'ANNULEE'
  );
}

loadEvenementsComplets(): void {
  this.http.get<any[]>('http://127.0.0.1:8000/api/reservations/complets').subscribe({
    next: (data) => {
      // On stocke les IDs des événements complets pour un accès rapide
      this.evenementsComplets = data.map(ev => ev.id);
    },
    error: (err) => {
      this.messageService.add({
        severity: 'error',
        summary: 'Erreur',
        detail: 'Impossible de charger les événements complets'
      });
    }
  });
}
isEvenementComplet(event: any): boolean {
  return this.evenementsComplets.includes(event.id);
}

    openPhotoUploadDialog(event: any): void {
      this.uploadedImages = []; // Réinitialiser les images chargées
        this.selectedEvent = event;
        this.photoUploadDialogVisible = true;

        // Example: Load existing images for the event (replace with actual API call)
        this.http.get(`http://localhost:8000/api/evenements/${event.id}/photos`).subscribe({
            next: (response: any) => {
                this.uploadedImages = response.photos.map((photo: string) => ({
                    itemImageSrc: `http://localhost:8000/storage/${photo}`,
                    thumbnailImageSrc: `http://localhost:8000/storage/${photo}`
                }));
            },
            error: (error) => {
                console.error('Error loading photos:', error);
            }
        });
    }

    enlargedImage: string | null = null;
    showImageDialog: boolean = false;

     onImageClick(imageSrc: string) {
        this.enlargedImage = imageSrc;
        this.showImageDialog = true;
    }

    getReservationForCurrentUser(event: any): any | null {
  const userId = this.currentUserId;
  if (!userId) return null;

  if (event.reservations && Array.isArray(event.reservations)) {
    const reservation = event.reservations.find((r: any) =>
      Number(r.employe_id) === userId && r.statut !== 'ANNULEE'
    );
    if (reservation) return reservation;
  }

  return null;
    }

   confirmerModification(type: string) {
    console.log(`Confirmer la modification pour le type: ${type}`);
  const payload: any = {
    evenement_id: this.evenementAModifier?.id,
    employe_id: this.currentUserId
  };

  if (type == 'enfants') {
    payload.nombre_enfants = this.reservationData.nombre_enfants;
    payload.ages_enfants = this.reservationData.ages_enfants;
  } else if (type == 'partenaire') {
    console.log('Modification partenaire:', this.reservationData.prenom_partenaire, this.reservationData.nom_partenaire, this.reservationData.cin_partenaire);
    payload.prenom_partenaire = this.reservationData.prenom_partenaire;
    payload.nom_partenaire = this.reservationData.nom_partenaire;
    payload.cin_partenaire = this.reservationData.cin_partenaire;
  } else if (type === 'all') {
    payload.nombre_enfants = this.reservationData.nombre_enfants || this.reservationData.nombreEnfants;
    payload.ages_enfants = this.reservationData.ages_enfants || this.reservationData.agesEnfants;
    payload.prenom_partenaire = this.reservationData.prenom_partenaire || this.reservationData.prenomPartenaire;
    payload.nom_partenaire = this.reservationData.nom_partenaire || this.reservationData.nomPartenaire;
    payload.cin_partenaire = this.reservationData.cin_partenaire || this.reservationData.cinPartenaire;
  }

  this.http.put('http://localhost:8000/api/reservations/update-famille', payload).subscribe({
    next: (response: any) => {
      this.messageService.add({
        severity: 'success',
        summary: 'Succès',
        detail: response.message || 'Modification enregistrée.'
      });
      this.modifierDialogVisible = false;
      this.modificationEnfants = false;
      this.modificationPartenaire = false;
    },
    error: (err) => {
      this.messageService.add({
        severity: 'error',
        summary: 'Erreur',
        detail: err.error?.message || 'Erreur lors de la modification.'
      });
    }
  });
}


}