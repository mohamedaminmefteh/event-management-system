import { Component, OnInit } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { LayoutService } from "./service/app.layout.service";
import { KeycloakSecurityService } from '../services/keycloak-security.service';
import { EmployesService } from '../demo/service/employes.service';

@Component({
    selector: 'app-topbar',
    templateUrl: './app.topbar.component.html',
    styles: [`
        .layout-profile-button {
            padding: 0;
            display: flex;
            align-items: center;
            cursor: pointer;
            border-radius: 12px;
            padding: 0.5rem;
            transition: background-color 0.2s;
        }
        .layout-profile-button:hover {
            background-color: var(--surface-hover);
        }
        .profile-image {
            width: 32px;
            height: 32px;
        }
        .profile-info {
            margin-left: 1rem;
            display: flex;
            flex-direction: column;
        }
        .profile-name {
            font-size: 1rem;
            font-weight: 600;
            color: var(--text-color);
        }
        .profile-role {
            font-size: 0.875rem;
            color: var(--text-color-secondary);
        }
        .welcome-message {
            color: white;
            font-weight: bold;
            font-size: 1.2rem;
            margin-left: auto;
            margin-right: 1rem;
            display: flex;
            align-items: center;
            flex-direction: column;
        }
        .welcome-message .subtext {
            font-size: 0.9rem;
            font-weight: normal;
        }
    `]
})
export class AppTopBarComponent implements OnInit {
    items: MenuItem[] = [];
    title = 'AngularFrontWebAPP';
    userName: string | null = null;

    constructor(
        public securityService: KeycloakSecurityService,
        public layoutService: LayoutService,
        public employeService: EmployesService
    ) { }

    ngOnInit(): void {
        this.items = [
            {
                label: 'Change Password',
                icon: 'pi pi-key',
                command: () => this.onChangePassword()
            },
            {
                separator: true
            },
            {
                label: 'Logout',
                icon: 'pi pi-sign-out',
                command: () => this.onLogout()
            }
        ];

        // Essayer d'initialiser userName dès que possible
        this.loadUserName();
    }

    private loadUserName() {
        this.userName = this.securityService.getUserName();
        console.log('Nom utilisateur:', this.userName);
        console.log('mail utilisateur:', this.securityService.getUserEmail());

        this.employeService.getEmployeByMail(this.securityService.getUserEmail()).subscribe({
            next: (employe) => {
                console.log('Employé trouvé:', employe);
                if (employe && employe.id) {
                    localStorage.setItem('employeId', employe.id.toString());
                }
                // Vous pouvez utiliser l'employé ici si nécessaire
            },
            error: (error) => {
                console.error('Erreur lors de la récupération de l\'employé:', error);
                // Si l'employé n'est pas trouvé, vous pouvez gérer l'erreur ici
            }
        });

        // Si userName est undefined, essayer de recharger plus tard
        if (!this.userName) {
            setTimeout(() => {
                this.userName = this.securityService.getUserName();
                console.log('Nom utilisateur (retry):', this.userName);
            }, 1000);
        }
    }

    onLogout(): void {
        this.securityService.logout();
    }

    onLogin(): void {
        this.securityService.kc?.login();
    }

    onChangePassword(): void {
        this.securityService.kc?.accountManagement();
    }

    isAppManager(): boolean {
        return this.securityService.kc?.hasRealmRole('app-manager') || false;
    }

    getInitials(): string {
        const userName = this.securityService.getUserName() || '';
        return userName
            .split(' ')
            .map(name => name.charAt(0))
            .join('')
            .toUpperCase();
    }
}
