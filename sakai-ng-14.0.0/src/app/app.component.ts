import { Component, OnInit } from '@angular/core';
import { PrimeNGConfig } from 'primeng/api';
import { KeycloakSecurityService } from './services/keycloak-security.service';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html'
})
export class AppComponent implements OnInit {

    menuMode = 'static';

    constructor(
        private primengConfig: PrimeNGConfig,
        private securityService: KeycloakSecurityService
    ) { }

    ngOnInit() {
        this.securityService.handlePostLoginRedirect();
        this.primengConfig.ripple = true;
        document.documentElement.style.fontSize = '14px';
    }
}
