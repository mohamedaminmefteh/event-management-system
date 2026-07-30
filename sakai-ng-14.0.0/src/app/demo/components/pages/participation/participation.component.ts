import { Component, OnInit } from '@angular/core';
import { Participation } from 'src/app/demo/api/participation';
import { MenuItem, MessageService } from 'primeng/api';
import { Table } from 'primeng/table';
import { ParticipationService } from 'src/app/demo/service/participation.service';
import { EventService } from 'src/app/demo/service/event.service';
import { EmployesService } from 'src/app/demo/service/employes.service';

@Component({
  templateUrl: './participation.component.html',
  providers: [MessageService],
})
export class ParticipationComponent implements OnInit {

  items: MenuItem[] = [
    { label: 'Accueil', routerLink: '/' },
    { label: 'Participation' }
  ];

  participationDialog = false;
  deleteParticipationDialog = false;
  deleteParticipantDialog = false;
  deleteParticipantsDialog = false;

  evenementsDisponibles: { label: string; value: string }[] = [];
  selectedEvenement: string | null = null;
  participationDialogHeader = 'New Participation';

  employesDisponibles: { label: string; value: any }[] = [];
  selectedEmploye: any = null;

  participants: Participation[] = [];
  newParticipation: Participation = {
    nom_participant: '',
    event: '',
    local: '',
    nombreFamille: 0,
    date_participation: new Date(),
    status: ''
  };

  selectedParticipants: Participation[] = [];
  submitted = false;

  cols: any[] = [];
  rowsPerPageOptions = [5, 10, 20];

  events: any[] = [];
  isFamilyEvent = false;

  constructor(
    private participationService: ParticipationService,
    private messageService: MessageService,
    private eventService: EventService,
    private employesService: EmployesService
  ) {}

  ngOnInit(): void {
    this.loadParticipations();
    this.loadEvents();
    this.loadEmployes();

    this.cols = [
      { field: 'nom_participant', header: 'Participant Name' },
      { field: 'local', header: 'Local' },
      { field: 'event', header: 'Event Name' },
      { field: 'nombreFamille', header: 'Number of Families' },
      { field: 'date_participation', header: 'Participation Date' },
      { field: 'status', header: 'Status' }
    ];

    this.statuses = [
      { label: 'Confirmé', value: 'CONFIRMEE' },
      { label: 'En attente', value: 'EN_ATTENTE' },
      { label: 'Annulé', value: 'ANNULEE' }
    ];
  }

  loadEmployes(): void {
    this.employesService.getAllEmployes().subscribe({
      next: (data) => {
        this.employesDisponibles = data.map((emp: any) => ({
          label: `${emp.prenom} ${emp.nom}`,
          value: emp
        }));
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load employees', life: 3000 });
      }
    });
  }

  loadParticipations(): void {
    this.participationService.getParticipations().subscribe({
      next: (data) => this.participants = data,
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load participations', life: 3000 });
      }
    });
  }

  loadEvents(): void {
    this.eventService.getEvents().subscribe({
      next: (data) => {
        this.events = data;
        this.participationService.setEventsCache(data);
        this.evenementsDisponibles = data.map((ev: any) => ({
          label: ev.titre,
          value: ev.titre
        }));
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load events', life: 3000 });
      }
    });
  }

  onEventChange(event: any): void {
    this.isFamilyEvent = Boolean(event?.isFamilyEvent);
    if (!this.isFamilyEvent) {
      this.newParticipation.nombreFamille = 0;
    }
  }

  onEmployeChange(event: any): void {
    if (event?.value) {
      const employe = event.value;
      this.newParticipation.nom_participant = `${employe.prenom} ${employe.nom}`;
      this.newParticipation.local = employe.local || '';
      localStorage.setItem('selectedEmployeId', employe.id.toString());
    }
  }

  openNew(): void {
    this.selectedEmploye = null;
    this.newParticipation = {
      nom_participant: '',
      event: '',
      local: '',
      nombreFamille: 0,
      date_participation: new Date(),
      status: ''
    };
    this.submitted = false;
    this.participationDialog = true;
    this.participationDialogHeader = 'New Participation';
  }

  deleteSelectedParticipations(): void {
    this.deleteParticipantsDialog = true;
  }

  editParticipation(participation: Participation): void {
    this.newParticipation = { ...participation };
    this.participationDialog = true;
    this.participationDialogHeader = 'Edit Participation';
  }

  deleteParticipation(participation: Participation): void {
    this.newParticipation = { ...participation };
    this.deleteParticipationDialog = true;
  }

  confirmDelete(): void {
    if (!this.newParticipation.id) {
      return;
    }

    this.participationService.deleteParticipation(this.newParticipation).subscribe({
      next: () => {
        this.participants = this.participants.filter(val => val.id !== this.newParticipation.id);
        this.messageService.add({ severity: 'success', summary: 'Successful', detail: 'Participation Deleted', life: 3000 });
        this.deleteParticipationDialog = false;
        this.resetNewParticipation();
      },
      error: (err) => {
        console.error('Error deleting participation:', err);
        let detail = 'Failed to delete participation';
        if (err.error?.errors) {
          const errors = Object.values(err.error.errors).flat();
          detail = errors.join(', ');
        } else if (err.error?.message) {
          detail = err.error.message;
        }
        this.messageService.add({ severity: 'error', summary: 'Error', detail, life: 3000 });
      }
    });
  }

  confirmDeleteSelected(): void {
    if (!this.selectedParticipants.length) {
      return;
    }

    this.deleteParticipantDialog = false;
    this.deleteParticipantsDialog = false;

    const selectedIds = this.selectedParticipants.map(participation => participation.id!).filter(Boolean);

    this.participationService.deleteParticipations(selectedIds).subscribe({
      next: () => {
        this.participants = this.participants.filter(val => !selectedIds.includes(val.id!));
        this.messageService.add({ severity: 'success', summary: 'Successful', detail: 'Participations Deleted', life: 3000 });
        this.selectedParticipants = [];
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to delete participations', life: 3000 });
      }
    });
  }

  saveParticipation(): void {
    this.submitted = true;

    const isValid = this.selectedEmploye
      && this.newParticipation.event?.trim()
      && this.newParticipation.local?.trim()
      && this.newParticipation.nombreFamille >= 0
      && this.newParticipation.date_participation;

    if (!isValid) {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Please fill all required fields', life: 3000 });
      return;
    }

    const request$ = this.newParticipation.id
      ? this.participationService.updateParticipation(this.newParticipation.id, this.newParticipation)
      : this.participationService.addParticipation(this.newParticipation);

    request$.subscribe({
      next: (data) => {
        if (this.newParticipation.id) {
          const index = this.findIndexById(this.newParticipation.id);
          if (index !== -1) {
            this.participants[index] = data;
            this.messageService.add({ severity: 'success', summary: 'Successful', detail: 'Participation Updated', life: 3000 });
          }
        } else {
          this.participants.push(data);
          this.messageService.add({ severity: 'success', summary: 'Successful', detail: 'Participation Created', life: 3000 });
        }
        this.participationDialog = false;
        this.resetNewParticipation();
      },
      error: (err) => {
        console.error('Error saving participation:', err);
        let detail = this.newParticipation.id ? 'Failed to update participation' : 'Failed to create participation';
        if (err.error?.errors) {
          const errors = Object.values(err.error.errors).flat();
          detail = errors.join(', ');
        } else if (err.error?.message) {
          detail = err.error.message;
        }
        this.messageService.add({ severity: 'error', summary: 'Error', detail, life: 3000 });
      }
    });
  }

  findIndexById(id: number): number {
    return this.participants.findIndex(val => val.id === id);
  }

  resetNewParticipation(): void {
    this.selectedEmploye = null;
    this.newParticipation = {
      nom_participant: '',
      event: '',
      local: '',
      nombreFamille: 0,
      date_participation: new Date(),
      status: ''
    };
  }

  onGlobalFilter(table: Table, event: Event): void {
    table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }

  hideDialog(): void {
    this.participationDialog = false;
    this.submitted = false;
  }

  locals: any[] = [
    { label: 'Tunis', value: 'Tunis' },
    { label: 'Sfax', value: 'Sfax' },
    { label: 'Sousse', value: 'Sousse' }
  ];

  selectedLocal = '';
  selectedStatus = '';

  statuses = [
    { label: 'Confirmé', value: 'CONFIRMEE' },
    { label: 'En attente', value: 'EN_ATTENTE' },
    { label: 'Annulé', value: 'ANNULEE' }
  ];

  visibleReasonParticipantId: number | null = null;

  toggleCancelReason(participant: Participation): void {
    const participantId = participant.id ?? null;
    this.visibleReasonParticipantId = this.visibleReasonParticipantId === participantId ? null : participantId;
  }
}
