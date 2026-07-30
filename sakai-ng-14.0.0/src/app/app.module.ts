import { APP_INITIALIZER, NgModule } from '@angular/core';
import { HashLocationStrategy, LocationStrategy } from '@angular/common';
import { AppComponent } from './app.component';
import { BrowserModule } from '@angular/platform-browser';
import { AppRoutingModule } from './app-routing.module';
import { AppLayoutModule } from './layout/app.layout.module';
import { NotfoundComponent } from './demo/components/notfound/notfound.component';
import { ProductService } from './demo/service/product.service';
import { CountryService } from './demo/service/country.service';
import { CustomerService } from './demo/service/customer.service';
import { IconService } from './demo/service/icon.service';
import { NodeService } from './demo/service/node.service';
import { PhotoService } from './demo/service/photo.service';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { MenuModule } from 'primeng/menu';
import { SplitButtonModule } from 'primeng/splitbutton';
import { ReactiveFormsModule } from '@angular/forms'; // Importez ReactiveFormsModule




import { AvatarModule } from 'primeng/avatar';
import { BadgeModule } from 'primeng/badge';



// PrimeNG Modules
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { CalendarModule } from 'primeng/calendar';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { KeycloakSecurityService } from './services/keycloak-security.service';
import { AppTopBarComponent } from './layout/app.topbar.component';

// Import EmployesModule

export function kcFactory(kcSecurity: KeycloakSecurityService) {
    return () => kcSecurity.init();

}

@NgModule({
    declarations: [
        AppComponent,
        NotfoundComponent,
        
        
    ],
    imports: [
        BrowserModule,
        AppRoutingModule,
        ButtonModule,
        TableModule,
        DialogModule,
        CalendarModule,
        DropdownModule,
        InputTextModule,
        FormsModule,
        AppLayoutModule,
        HttpClientModule,
        BadgeModule,
        AvatarModule,
        MenuModule,
        SplitButtonModule,
        ReactiveFormsModule // Ajoutez ReactiveFormsModule ici
    ],
    providers: [
        { provide: LocationStrategy, useClass: HashLocationStrategy },
        { provide: APP_INITIALIZER, deps: [KeycloakSecurityService], useFactory:kcFactory, multi:true },
        CountryService,
        CustomerService,
        IconService,
        NodeService,
        PhotoService,
        ProductService
    ],
    bootstrap: [AppComponent]
})
export class AppModule { }