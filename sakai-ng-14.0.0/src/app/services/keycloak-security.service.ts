import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { KeycloakInstance } from 'keycloak-js';

declare var Keycloak: any;

@Injectable({
  providedIn: 'root'
})
export class KeycloakSecurityService {

  kc!: KeycloakInstance;
  private readonly redirectAfterLoginKey = 'redirectAfterLogin';

  constructor(private http: HttpClient, private router: Router) {}

  public async init() {
    console.log("Security Initialisation ...");

    this.kc = new Keycloak({
      url: 'http://localhost:8180/auth',
      realm: "PFE",
      clientId: "asm"
    });

    await this.kc.init({
      onLoad: 'login-required',
      checkLoginIframe: false,
      pkceMethod: 'S256',
      flow: 'standard',
      enableLogging: true,
      promiseType: 'native'
    });

      const realmRoles = this.getRealmRoles();
  const clientRoles = this.getClientRoles();
  const hasAdmin = this.hasRole('isAdmin');

  // 👇 Stockage dans le localStorage
  localStorage.setItem('isAdmin', hasAdmin ? '1' : '0');

    console.log('User connected:', this.kc.tokenParsed);
    console.log('Realm roles:', this.getRealmRoles());
    console.log('Client roles:', this.getClientRoles());
  }

  getDefaultRoute(): string[] {
    return this.hasRole('isAdmin') ? ['/'] : ['/pages/reservation'];
  }

  clearUserSession(): void {
    localStorage.removeItem('employeId');
    localStorage.removeItem('selectedEmployeId');
    localStorage.removeItem('isAdmin');
  }

  markRedirectAfterLogin(): void {
    sessionStorage.setItem(this.redirectAfterLoginKey, '1');
  }

  handlePostLoginRedirect(): void {
    if (sessionStorage.getItem(this.redirectAfterLoginKey) !== '1') {
      return;
    }

    sessionStorage.removeItem(this.redirectAfterLoginKey);
    this.router.navigate(this.getDefaultRoute());
  }

  logout(): void {
    this.markRedirectAfterLogin();
    this.clearUserSession();

    const redirectUri = `${window.location.origin}${window.location.pathname}#/`;
    this.kc?.logout({ redirectUri });
  }

  /** Retourne les rôles au niveau du realm */
  getRealmRoles(): string[] {
    return this.kc.tokenParsed?.realm_access?.roles || [];
  }

  /** Retourne les rôles au niveau du client */
  getClientRoles(): string[] {
    const clientId = 'asm';
    return this.kc.tokenParsed?.resource_access?.[clientId]?.roles || [];
  }

  /** Exemple d'une méthode de vérification de rôle */
  hasRole(role: string): boolean {
    return this.getRealmRoles().includes(role) || this.getClientRoles().includes(role);
  }
  getUserName(): string {
        return (this.kc.tokenParsed as any)?.name || '';
    }

    getUserEmail(): string {
        return (this.kc.tokenParsed as any)?.email || '';
    }
}
