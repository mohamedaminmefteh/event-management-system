import { Component, OnInit } from '@angular/core';
import { EventService } from 'src/app/demo/service/event.service';
import { Event } from 'src/app/demo/api/event';
import { Table } from 'primeng/table';
import { MenuItem, MessageService } from 'primeng/api';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';

import * as L from 'leaflet';
import 'leaflet-routing-machine';
// import { CountService } from 'src/app/services/count.service';
const DEFAULT_LAT = 33.886917; // Latitude du centre de la Tunisie
const DEFAULT_LON = 9.537499; // Longitude du centre de la Tunisie
const TITULO = 'Proyecto';
const iconRetinaUrl = 'assets/marker-icon-2x.png';
const iconUrl = 'assets/marker-icon.png';
const shadowUrl = 'assets/marker-shadow.png';
interface Activity {
    heureDebut: string;
    heureFin: string;
    details?: string;
}


@Component({
    selector: 'app-event',
    templateUrl: './event.component.html',
    styleUrls: ['./event.component.scss'],
    providers: [MessageService]
})
export class EventComponent implements OnInit {
    eventDialog: boolean = false;
    deleteEventDialog: boolean = false;
    deleteEventsDialog: boolean = false;
    planningDialogVisible: boolean = false;
    selectedEventPlanning: any = null;
    feedbackDialogVisible: boolean = false;
    feedbacks: any[] = [];
    expandedRows: { [key: string]: boolean } = {};

    today: Date = new Date();

    showMapDialog = false;
    map: any;
    marker: any;
    showLocalisationDialog: boolean = false; // Contrôle le p-dialog
    idEvent: any;
    selectedEvent: any;
    photoUploadDialogVisible: boolean = false;
    uploadedImages: any[] = [];
    galleriaResponsiveOptions = [
        { breakpoint: '1024px', numVisible: 5 },
        { breakpoint: '768px', numVisible: 3 },
        { breakpoint: '560px', numVisible: 1 }
    ];


    items: MenuItem[] = [
        { label: 'Accueil', routerLink: '/' },
        { label: 'Evenement' }
    ];

    events: Event[] = [];
    allEvents: Event[] = [];

    newEvent: any = {
        id: null,
        titre: '',
        description: '',
        date_debut: null,
        date_fin: null,
        lieu: '',
        capacite: null,
        local: '',
        categorie: '',
        statut: 'PLANIFIER'
    };

    selectedFiles: File[] = [];


    selectedEvents: Event[] = [];
    submitted: boolean = false;
    eventDialogHeader: string = 'New Event';
    enlargedImage: string | null = null;
    showImageDialog: boolean = false;

    cols: any[] = [];
    rowsPerPageOptions = [5, 10, 20];

    statutOptions: any[] = [
        { label: 'Planifier', value: 'PLANIFIER' },
        { label: 'En cours', value: 'EN_COURS' },
        { label: 'Cloturer', value: 'CLOTURE' }
    ];

    categorieOptions: any[] = [
        { label: 'Familial', value: 'Familial' },
        { label: 'Non familial', value: 'Non familial' }
    ];

    localOptions: any[] = [
        { label: 'Sfax', value: 'Sfax' },
        { label: 'Tunis', value: 'Tunis' },
        { label: 'Sousse', value: 'Sousse' }
    ];

    cities = [
        { label: 'Tunis', value: 'Tunis' },
        { label: 'Sfax', value: 'Sfax' },
        { label: 'Sousse', value: 'Sousse' }
    ];
    selectedLocal: string | null = null;
    selectedStatus: string | null = null;

    statuses = [
        { label: 'Planifier', value: 'PLANIFIER' },
        { label: 'En cours', value: 'EN_COURS' },
        { label: 'Cloturer', value: 'CLOTURE' }
    ];

    planningActivities: any[] = [];

    constructor(
        private eventService: EventService,
        private messageService: MessageService,
        private http: HttpClient
    ) { }

    ngOnInit() {
        this.loadEvents();
        this.cols = [
            { field: 'id', header: 'ID' },
            { field: 'titre', header: 'Titre' },
            { field: 'description', header: 'Description' },
            { field: 'date_debut', header: 'Date Début' },
            { field: 'date_fin', header: 'Date Fin' },
            { field: 'lieu', header: 'Lieu' },
            { field: 'capacite', header: 'Capacité' },
            { field: 'local', header: 'Local' },
            { field: 'categorie', header: 'Catégorie' },
            { field: 'statut', header: 'Statut' }
        ];
    }

    loadEvents(): void {
        this.eventService.getEvents().subscribe({
            next: (data: Event[]) => {
                this.events = data;
                this.allEvents = [...data]; // ✅ important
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

    onLocalChange(local: string | null) {
        if (!local) {
            this.events = [...this.allEvents];
        } else {
            this.events = this.allEvents.filter(event =>
                event.local?.toLowerCase().trim() === local.toLowerCase().trim()
            );
        }
        console.log('Filtrage local :', local, this.events);
    }

    openNew(): void {
        this.newEvent = {
            id: null,
            titre: '',
            description: '',
            date_debut: null,
            date_fin: null,
            lieu: '',
            capacite: null,
            local: '',
            categorie: '',
            statut: 'PLANIFIER'
        };
        this.submitted = false;
        this.eventDialog = true;
        this.eventDialogHeader = 'Nouvel Événement';
    }

    deleteSelectedEvents(): void {
        this.deleteEventsDialog = true;
    }

    editEvent(event: Event): void {
        this.newEvent = { ...event };
        this.eventDialog = true;
        this.eventDialogHeader = 'Modifier Événement';
    }

    deleteEvent(event: Event): void {
        this.newEvent = { ...event };
        this.deleteEventDialog = true;
    }

    confirmDelete(): void {
        this.deleteEventDialog = false;
        if (this.newEvent.id) {
            this.eventService.deleteEvent(this.newEvent.id).subscribe({
                next: () => {
                    this.events = this.events.filter(val => val.id !== this.newEvent.id);
                    this.messageService.add({
                        severity: 'success',
                        summary: 'Succès',
                        detail: 'Événement supprimé',
                        life: 3000
                    });
                    this.resetNewEvent();
                },
                error: (err: HttpErrorResponse) => {
                    console.error('Erreur de suppression:', err);
                    this.messageService.add({
                        severity: 'error',
                        summary: 'Erreur',
                        detail: 'Échec de la suppression',
                        life: 3000
                    });
                }
            });
        }
    }

    confirmDeleteSelected(): void {
        this.deleteEventsDialog = false;
        const ids = this.selectedEvents.map(event => event.id!).filter(id => id !== null);
        if (ids.length > 0) {
            const deleteRequests = ids.map(id => this.eventService.deleteEvent(id));
            Promise.all(deleteRequests.map(req => req.toPromise()))
                .then(() => {
                    this.events = this.events.filter(val => !this.selectedEvents.includes(val));
                    this.messageService.add({
                        severity: 'success',
                        summary: 'Succès',
                        detail: 'Événements supprimés',
                        life: 3000
                    });
                    this.selectedEvents = [];
                })
                .catch((err: HttpErrorResponse) => {
                    console.error('Erreur de suppression multiple:', err);
                    this.messageService.add({
                        severity: 'error',
                        summary: 'Erreur',
                        detail: 'Échec de la suppression des événements',
                        life: 3000
                    });
                });
        }
    }

    saveEventOld(): void {
        this.submitted = true;

        if (
            !this.newEvent.titre?.trim() ||
            !this.newEvent.description?.trim() ||
            !this.newEvent.date_debut ||
            !this.newEvent.date_fin ||
            !this.newEvent.lieu?.trim() ||
            !this.newEvent.local ||
            !this.newEvent.categorie ||
            this.newEvent.capacite === null || this.newEvent.capacite < 0 ||
            !this.newEvent.statut
        ) {
            this.messageService.add({
                severity: 'error',
                summary: 'Erreur',
                detail: 'Veuillez remplir tous les champs obligatoires correctement',
                life: 3000
            });
            return;
        }

        try {
            const payload: Event = {
                id: this.newEvent.id || undefined,
                titre: this.newEvent.titre.trim(),
                description: this.newEvent.description.trim(),
                date_debut: this.formatDateForBackend(this.newEvent.date_debut),
                date_fin: this.formatDateForBackend(this.newEvent.date_fin),
                lieu: this.newEvent.lieu.trim(),
                capacite: Number(this.newEvent.capacite),
                local: this.newEvent.local,
                categorie: this.newEvent.categorie,
                statut: this.newEvent.statut,
                image: this.selectedFiles.length > 0 ? this.selectedFiles[0] : null,
            };
        

            if (this.newEvent.id) {
                this.eventService.updateEvent(this.newEvent.id, payload).subscribe({
                    next: (data: Event) => {
                        const index = this.findIndexById(this.newEvent.id!);
                        if (index !== -1) {
                            this.events[index] = data;
                        }
                        this.messageService.add({
                            severity: 'success',
                            summary: 'Succès',
                            detail: 'Événement mis à jour',
                            life: 3000
                        });
                        this.eventDialog = false;
                        this.resetNewEvent();
                    },
                    error: (err: HttpErrorResponse) => {
                        this.showErrorMessages(err);
                    }
                });
            } else {
                this.eventService.addEvent(payload).subscribe({
                    next: (data: any) => {
                        this.events.push(data.event ?? data);
                        this.messageService.add({
                            severity: 'success',
                            summary: 'Succès',
                            detail: data.message || 'Événement créé et e-mail envoyé',
                            life: 3000
                        });
                        this.idEvent = data['evenement']['id'];
                        this.eventDialog = false;
                        this.resetNewEvent();
                        this.loadEvents();
                        this.showLocalisationDialog = true;

                    },
                    error: (err: HttpErrorResponse) => {
                        this.messageService.add({
                            severity: 'error',
                            summary: 'Erreur',
                            detail: err.error?.message || 'Une erreur est survenue lors de la création de l\'événement.',
                            life: 5000
                        });
                    }
                });
            }
        } catch (e) {
            this.messageService.add({
                severity: 'error',
                summary: 'Erreur',
                detail: 'Erreur dans les données, veuillez vérifier les dates',
                life: 3000
            });
        }
    }

    saveEvent(): void {
    this.submitted = true;

    if (
        !this.newEvent.titre?.trim() ||
        !this.newEvent.description?.trim() ||
        !this.newEvent.date_debut ||
        !this.newEvent.date_fin ||
        !this.newEvent.lieu?.trim() ||
        !this.newEvent.local ||
        !this.newEvent.categorie ||
        this.newEvent.capacite === null || this.newEvent.capacite < 0 ||
        !this.newEvent.statut
    ) {
        this.messageService.add({
            severity: 'error',
            summary: 'Erreur',
            detail: 'Veuillez remplir tous les champs obligatoires correctement',
            life: 3000
        });
        return;
    }

    try {
        const formData = new FormData();
        formData.append('titre', this.newEvent.titre.trim());
        formData.append('description', this.newEvent.description.trim());
        formData.append('date_debut', this.formatDateForBackend(this.newEvent.date_debut));
        formData.append('date_fin', this.formatDateForBackend(this.newEvent.date_fin));
        formData.append('lieu', this.newEvent.lieu.trim());
        formData.append('capacite', String(this.newEvent.capacite));
        formData.append('local', this.newEvent.local);
        formData.append('categorie', this.newEvent.categorie);
        formData.append('statut', this.newEvent.statut);

        // Ajoute l'image si sélectionnée
        if (this.selectedFiles && this.selectedFiles.length > 0) {
            formData.append('image', this.selectedFiles[0]);
        }

        if (this.newEvent.id) {
            // Pour la modification, on utilise POST avec _method=PUT
            this.http.post(`http://localhost:8000/api/evenements/${this.newEvent.id}?_method=PUT`, formData).subscribe({
                next: (data: any) => {
                    const index = this.findIndexById(this.newEvent.id!);
                    if (index !== -1) {
                        this.events[index] = data.evenement ?? data;
                    }
                    this.messageService.add({
                        severity: 'success',
                        summary: 'Succès',
                        detail: data.message || 'Événement mis à jour',
                        life: 3000
                    });
                    this.eventDialog = false;
                    this.resetNewEvent();
                    this.loadEvents();
                },
                error: (err: HttpErrorResponse) => {
                    this.showErrorMessages(err);
                }
            });
        } else {
            // Création
            this.http.post('http://localhost:8000/api/evenements', formData).subscribe({
                next: (data: any) => {
                    this.events.push(data.evenement ?? data);
                    this.messageService.add({
                        severity: 'success',
                        summary: 'Succès',
                        detail: data.message || 'Événement créé et e-mail envoyé',
                        life: 3000
                    });
                    this.idEvent = data['evenement']['id'];
                    this.eventDialog = false;
                    this.resetNewEvent();
                    this.loadEvents();
                    this.showLocalisationDialog = true;
                },
                error: (err: HttpErrorResponse) => {
                    this.messageService.add({
                        severity: 'error',
                        summary: 'Erreur',
                        detail: err.error?.message || 'Une erreur est survenue lors de la création de l\'événement.',
                        life: 5000
                    });
                }
            });
        }
    } catch (e) {
        this.messageService.add({
            severity: 'error',
            summary: 'Erreur',
            detail: 'Erreur dans les données, veuillez vérifier les dates',
            life: 3000
        });
    }
}

    private formatDateForBackend(date: Date | string): string {
        if (!date) {
            throw new Error('La date est invalide ou manquante.');
        }
        return new Date(date).toISOString().split('T')[0];
    }

    private showErrorMessages(err: HttpErrorResponse): void {
        let errorMessage = 'Une erreur est survenue';
        if (err.status === 422 && err.error.errors) {
            errorMessage = Object.values(err.error.errors)
                .flat()
                .map((msg: any) => String(msg))
                .join(', ');
        } else if (err.error.message) {
            errorMessage = err.error.message;
        }

        this.messageService.add({
            severity: 'error',
            summary: 'Erreur',
            detail: errorMessage,
            life: 5000
        });
    }

    findIndexById(id: number): number {
        return this.events.findIndex(val => val.id === id);
    }

    resetNewEvent(): void {
        this.newEvent = {
            id: null,
            titre: '',
            description: '',
            date_debut: null,
            date_fin: null,
            lieu: '',
            capacite: null,
            local: '',
            categorie: '',
            statut: 'PLANIFIER'
        };
        this.submitted = false;
    }

    hideDialog(): void {
        this.eventDialog = false;
        this.submitted = false;
    }

    onGlobalFilter(table: Table, event: any): void {
        table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
    }

    openPlanningDialog(event: any) {
        this.selectedEventPlanning = event;
        this.planningActivities = [
            { heureDebut: '', heureFin: '', details: '' }
        ];
        this.planningDialogVisible = true;
    }

    addActivity() {
        this.planningActivities.push({ heureDebut: '', heureFin: '', details: '' });
    }

    removeActivity(index: number) {
        this.planningActivities.splice(index, 1);
    }

    savePlanning(): void {
        if (!this.selectedEventPlanning?.id) {
            console.error("Aucun événement sélectionné.");
            return;
        }

        const payload = {
            activites: this.planningActivities.map(a => ({
                heure_debut: a.heureDebut,
                heure_fin: a.heureFin,
                details: a.details || ''
            }))
        };

        this.http.post(`http://localhost:8000/api/evenements/${this.selectedEventPlanning.id}/activites`, payload)
            .subscribe({
                next: (response: any) => {
                    console.log('Activités enregistrées avec succès', response);
                    this.planningDialogVisible = false;
                    this.planningActivities = [];
                },
                error: (error) => {
                    console.error('Erreur lors de l’enregistrement des activités', error);
                }
            });
    }


 onImageSelect(event: any) {
    const file: File = event.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);
    formData.append('event_id', this.newEvent.id || ''); // ou l'ID de l'événement en cours de création/édition

    this.http.post('http://localhost:8000/api/evenements/upload-image', formData).subscribe({
        next: (response: any) => {
            this.messageService.add({
                severity: 'success',
                summary: 'Succès',
                detail: 'Image téléchargée avec succès.'
            });
            // Optionnel : mettre à jour l'image de l'événement dans le modèle local
            if (response.image_url) {
                this.newEvent.image = response.image_url;
            }
        },
        error: (err) => {
            console.error('Erreur lors du téléchargement de l\'image:', err);
            this.messageService.add({
                severity: 'error',
                summary: 'Erreur',
                detail: 'Erreur lors du téléchargement de l\'image.'
            });
        }
    });
}

    openMapDialog(): void {
        this.showMapDialog = true;
        setTimeout(() => {
            this.initMap();
        }, 100); // attendre que le DOM soit prêt
    }

    initMap(): void {
        if (this.map) {
            this.map.remove(); // reset carte
        }

        const icon = L.icon({
            iconUrl: 'assets/marker-icon.png',
            iconRetinaUrl: 'assets/marker-icon2.png',
            shadowUrl: 'assets/marker-icon.png',
            iconSize: [25, 41],
            iconAnchor: [12, 41],
            shadowSize: [41, 41],
        });

        this.map = L.map('map', {
            center: [33.8869, 9.5375], // centre Tunisie
            zoom: 6
        });

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '© OpenStreetMap contributors'
        }).addTo(this.map);

        // Lors du clic sur la carte
        this.map.on('click', (e: any) => {
            const latlng = e.latlng;

            // Retirer l'ancien marker s'il existe
            if (this.marker) {
                this.map.removeLayer(this.marker);
            }

            // Ajouter le nouveau marker
            this.marker = L.marker([latlng.lat, latlng.lng], { icon }).addTo(this.map)
                .bindPopup('Événement ici').openPopup();

            // Enregistrer les coordonnées dans l'événement
            this.newEvent.lat = latlng.lat;
            this.newEvent.lon = latlng.lng;

            console.log(this.newEvent)
        });
    }

    openLocalisationDialog() {
        this.openMapDialog();
    }
    validerPosition() {
        this.eventService.updateEventLocation(this.idEvent, this.newEvent.lat, this.newEvent.lon).subscribe({
            next: (data: any) => {
                this.showMapDialog = false;
                this.showLocalisationDialog = false;
                this.messageService.add({
                    severity: 'success',
                    summary: 'Succès',
                    detail: 'Localisation enregistrer avec succées',
                    life: 3000
                });
                this.loadEvents();


            }
        });
    }

    openLocalisation(event: any) {
        this.showMapDialog = true;
        this.selectedEvent = { ...event };
        this.idEvent = this.selectedEvent.id// Clone pour ne pas modifier l'objet original directement

        setTimeout(() => {
            if (this.map) {
                this.map.remove();
            }

            const icon = L.icon({
                iconUrl: 'assets/marker-icon.png',
                iconRetinaUrl: 'assets/marker-icon2.png',
                shadowUrl: 'assets/marker-icon.png',
                iconSize: [25, 41],
                iconAnchor: [12, 41],
                shadowSize: [41, 41],
            });

            const hasCoordinates =
                event.latitude && event.longitude &&
                !isNaN(parseFloat(event.latitude)) &&
                !isNaN(parseFloat(event.longitude));

            const lat = hasCoordinates ? parseFloat(event.latitude) : 34.7406; // Sfax
            const lng = hasCoordinates ? parseFloat(event.longitude) : 10.7600; // Sfax

            this.map = L.map('map', {
                center: [lat, lng],
                zoom: hasCoordinates ? 13 : 12
            });

            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                maxZoom: 19,
                attribution: '© OpenStreetMap contributors'
            }).addTo(this.map);

            // Ajouter le marqueur si coordonnées présentes
            if (hasCoordinates) {
                this.marker = L.marker([lat, lng], { icon }).addTo(this.map)
                    .bindPopup(event.titre || 'Événement ici').openPopup();
            } else {
                const popup = L.popup()
                    .setLatLng([lat, lng])
                    .setContent("Événement non localisé. Cliquez sur la carte pour le positionner.")
                    .openOn(this.map);
            }

            // 🎯 Gérer le clic sur la carte pour déplacer ou créer un marqueur
            this.map.on('click', (e: any) => {
                const latlng = e.latlng;

                // Retirer l'ancien marker
                if (this.marker) {
                    this.map.removeLayer(this.marker);
                }

                // Créer un nouveau marker à la nouvelle position
                this.marker = L.marker([latlng.lat, latlng.lng], { icon }).addTo(this.map)
                    .bindPopup("Nouvelle position").openPopup();

                // Stocker les nouvelles coordonnées
                this.newEvent.lat = latlng.lat.toString();
                this.newEvent.lon = latlng.lng.toString();

                console.log('Nouvelle position :', this.newEvent.lat, this.newEvent.lon);
            });
        }, 0);
    }

    loadFeedbacksByEvent(eventId: number): void {
        this.http.get<any[]>(`http://localhost:8000/api/feedbacks/evenement/${eventId}`).subscribe({
            next: (data) => {
                this.feedbacks = data;
            },
            error: (err) => {
                this.feedbacks = [];
                this.messageService.add({
                    severity: 'error',
                    summary: 'Erreur',
                    detail: 'Impossible de charger les feedbacks',
                    life: 3000
                });
            }
        });
    }

    openFeedbackDialog(event: any): void {
        console.log('Ouverture du dialogue de feedback pour l’événement:', event);
        this.selectedEvent = event;
        this.feedbackDialogVisible = true;

        // Appel de la méthode qui charge les feedbacks depuis l'API
        this.loadFeedbacksByEvent(event.id);

        // reset expansion
        this.expandedRows = {};
    }



    openPhotoUploadDialog(event: any): void {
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

    onPhotosSelected(event: any): void {
        // Ensure selectedFiles is an array of File objects
        this.selectedFiles = Array.from(event.files);
        console.log('Selected files:', this.selectedFiles);
    }

    uploadPhotos(): void {
        if (!Array.isArray(this.selectedFiles)) {
            console.error('Selected files are not an array:', this.selectedFiles);
            return;
        }

        const formData = new FormData();

        // Add selected files to FormData
        this.selectedFiles.forEach((file: File) => {
            formData.append('photos[]', file);
        });

        // Send files to the backend
        this.http.post(`http://localhost:8000/api/evenements/${this.selectedEvent.id}/upload-photos`, formData).subscribe({
            next: (response: any) => {
                console.log('Photos uploaded successfully:', response.photos);

                // Add uploaded photos to the gallery
                response.photos.forEach((photo: string) => {
                    this.uploadedImages.push({
                        itemImageSrc: `http://localhost:8000/storage/${photo}`,
                        thumbnailImageSrc: `http://localhost:8000/storage/${photo}`
                    });
                });

                this.selectedFiles = []; // Clear selected files
            },
            error: (error) => {
                console.error('Error uploading photos:', error);
            }
        });
    }


    getEventPhotos(eventId: number): void {
        this.http.get(`http://localhost:8000/api/evenements/${eventId}/photos`).subscribe({
            next: (response: any) => {
                console.log('Photos retrieved successfully:', response.photos);

                // Add retrieved photos to the gallery
                this.uploadedImages = response.photos.map((photo: string) => ({
                    itemImageSrc: `http://localhost:8000/storage/${photo}`,
                    thumbnailImageSrc: `http://localhost:8000/storage/${photo}`
                }));
            },
            error: (error) => {
                console.error('Error retrieving photos:', error);
            }
        });
    }
    onImageClick(imageSrc: string) {
        this.enlargedImage = imageSrc;
        this.showImageDialog = true;
    }
}
