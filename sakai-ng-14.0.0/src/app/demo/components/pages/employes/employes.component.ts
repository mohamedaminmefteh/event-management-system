import { Component, OnInit, ViewChild } from '@angular/core';
import { MessageService } from 'primeng/api';
import { Table } from 'primeng/table';
import { Employe } from 'src/app/demo/api/employes';
import { EmployesService } from 'src/app/demo/service/employes.service';
import { MenuItem } from 'primeng/api';


@Component({
    selector: 'app-employes',
    templateUrl: './employes.component.html',
    styleUrls: ['./employes.component.scss'],
    providers: [MessageService]
})
export class EmployesComponent implements OnInit {
    @ViewChild('dt1') dt1: Table | undefined;

    items: MenuItem[] = [];

    employes: Employe[] = [];
    selectedEmployes: Employe[] = [];

    newEmploye: Employe = this.initEmploye();
    editMode: boolean = false;
    submitted: boolean = false;
    loading: boolean = true;

    employeDialog: boolean = false;
    deleteEmployeDialog: boolean = false;

    rowsPerPageOptions = [10, 25, 50];

    localOptions = [
        { label: 'Sfax', value: 'Sfax' },
        { label: 'Tunis', value: 'Tunis' },
        { label: 'Sousse', value: 'Sousse' }
    ];

    departementOptions = [
        { label: 'Développement Backend', value: 'Développement Backend' },
        { label: 'Développement Frontend', value: 'Développement Frontend' },
        { label: 'Gestion de Projet', value: 'Gestion de Projet' },
        { label: 'DevOps', value: 'DevOps' }
    ];

    situationOptions = [
        { label: 'Célibataire', value: 'Célibataire' },
        { label: 'Marié', value: 'Marié' },
        { label: 'Divorcé', value: 'Divorcé' },
        { label: 'Autre', value: 'Autre' }
    ];

    statutOptions = [
        { label: 'actif', value: 'actif' },
        { label: 'en conge', value: 'en conge' },
        { label: 'termine', value: 'termine' }
    ];

    constructor(
        private employeService: EmployesService,
        private messageService: MessageService
    ) {}

    ngOnInit() {
        this.loadEmployes();
        this.items = [
            { label: 'Home', routerLink: ['/'] },
            { label: 'Employes', routerLink: ['/employes'] }
          ];
    }

    initEmploye(): Employe {
        return {
            nom: '',
            prenom: '',
            date_de_naissance: '',
            telephone: '',
            mail: '',
            local: '',
            departement: '',
            situation: '',
            statut: '',
            password: ''
        };
    }

    loadEmployes(): void {
        this.loading = true;
        this.employeService.getAllEmployes().subscribe({
            next: (data: Employe[]) => {
                this.employes = data;
                this.loading = false;
            },
            error: () => {
                this.loading = false;
                this.messageService.add({
                    severity: 'error',
                    summary: 'Erreur',
                    detail: 'Échec du chargement des employés',
                    life: 3000
                });
            }
        });
    }

    openNew(): void {
        this.newEmploye = this.initEmploye();
        this.submitted = false;
        this.editMode = false;
        this.employeDialog = true;
    }

    saveEmploye(): void {
        this.submitted = true;

        if (!this.isEmployeValid()) {
            this.messageService.add({
                severity: 'error',
                summary: 'Erreur',
                detail: 'Veuillez remplir tous les champs obligatoires',
                life: 3000
            });
            return;
        }

        const payload = this.preparePayload();

        console.log('📦 Payload envoyé :', payload);
        this.loading = true;

        if (this.editMode && payload.id) {
            this.employeService.updateEmploye(payload.id, payload).subscribe({
                next: (data: Employe) => {
                    this.employes = this.employes.map(e => e.id === data.id ? data : e);
                    this.messageService.add({
                        severity: 'success',
                        summary: 'Succès',
                        detail: 'Employé modifié avec succès',
                        life: 3000
                    });
                    this.closeDialog();
                },
                error: (err) => {
                    console.error('❌ Erreur lors de la modification :', err); // 🔍 LOG ICI AUSSI
                    this.handleError('modification');
                }
            });
        } else {
            this.employeService.createEmploye(payload).subscribe({
                next: (data: Employe) => {
                    this.employes.push(data);
                    this.messageService.add({
                        severity: 'success',
                        summary: 'Succès',
                        detail: 'Employé ajouté avec succès',
                        life: 3000
                    });
                    this.closeDialog();
                    this.loadEmployes;
                },
                error: (err) => {
                    console.error('❌ Erreur lors de l\'ajout :', err);           // 🔍 Erreur HTTP complète
                    console.log('📄 Détail Laravel :', err.error);              // 🔍 Message d’erreur Laravel
                    this.handleError('ajout');
                }
            });
        }
    }

    isEmployeValid(): boolean {
        const e = this.newEmploye;
        return !!e.nom?.trim() && !!e.prenom?.trim() && !!e.date_de_naissance &&
               !!e.telephone?.trim() && !!e.mail?.trim() &&
               !!e.local && !!e.departement && !!e.situation && !!e.statut;
    }

    preparePayload(): any {
        return {
            nom: this.newEmploye.nom.trim(),
            prenom: this.newEmploye.prenom.trim(),
            date_de_naissance: new Date(this.newEmploye.date_de_naissance).toISOString().split('T')[0],
            telephone: this.newEmploye.telephone.trim(),
            mail: this.newEmploye.mail.trim(),
            local: String(this.newEmploye.local).trim(),          // 🔧 Force en string
            departement: String(this.newEmploye.departement).trim(),  // 🔧 Force en string
            situation: String(this.newEmploye.situation).trim(),      // 🔧 Force en string
            statut: String(this.newEmploye.statut).trim(),         // 🔧 Force en string et supprime les espaces
            password: this.newEmploye.password      // 🔧 Force en string et supprime les espaces
        };
    }
    
    

    hideDialog(): void {
        this.employeDialog = false;
        this.submitted = false;
    }

    closeDialog(): void {
        this.employeDialog = false;
        this.submitted = false;
        this.loading = false;
        this.newEmploye = this.initEmploye();
    }

    handleError(action: string): void {
        this.loading = false;
        this.messageService.add({
            severity: 'error',
            summary: 'Erreur',
            detail: `Échec de la ${action} de l'employé`,
            life: 3000
        });
    }

    onGlobalFilter(table: Table, event: Event): void {
        table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
    }

    getSeverity(status: string): string {
        switch (status) {
            case 'actif': return 'success';
            case 'en conge': return 'warning';
            case 'termine': return 'danger';
            default: return 'info';
        }
    }

    editEmploye(emp: Employe): void {
        this.newEmploye = { ...emp };
        this.editMode = true;
        this.employeDialog = true;
    }

    confirmDelete(emp: Employe): void {
        this.newEmploye = { ...emp };
        this.deleteEmployeDialog = true;
    }

    deleteEmploye(): void {
        if (this.newEmploye.id) {
            this.employeService.deleteEmploye(this.newEmploye.id).subscribe({
                next: () => {
                    this.employes = this.employes.filter(e => e.id !== this.newEmploye.id);
                    this.messageService.add({
                        severity: 'success',
                        summary: 'Succès',
                        detail: 'Employé supprimé avec succès',
                        life: 3000
                    });
                    this.deleteEmployeDialog = false;
                    this.newEmploye = this.initEmploye();
                },
                error: () => this.handleError('suppression')
            });
        }
    }
}
