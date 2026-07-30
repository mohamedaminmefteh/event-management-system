import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule} from '@angular/forms';
import { TableModule } from 'primeng/table';
import { FileUploadModule } from 'primeng/fileupload';
import { ButtonModule } from 'primeng/button';
import { RippleModule } from 'primeng/ripple';
import { ToastModule } from 'primeng/toast';
import { ToolbarModule } from 'primeng/toolbar';
import { RatingModule } from 'primeng/rating';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { DropdownModule } from 'primeng/dropdown';
import { RadioButtonModule } from 'primeng/radiobutton';
import { InputNumberModule } from 'primeng/inputnumber';
import { DialogModule } from 'primeng/dialog';
import { ParticipationRoutingModule } from './participation-routing.module';
import { ParticipationComponent } from './participation.component';
import { CalendarModule } from 'primeng/calendar';
import { Route, RouterModule } from '@angular/router';
import { BreadcrumbModule } from 'primeng/breadcrumb';
const appRoutes: Route[] = [ 
    {
        path: '', component: ParticipationComponent 
    }
];



@NgModule({
  declarations: [ParticipationComponent],
  imports: [
       CommonModule,
          ParticipationRoutingModule,
          TableModule,
          FileUploadModule,
          CalendarModule,
          FormsModule,
          ButtonModule,
          RippleModule,
          ToastModule,
          ToolbarModule,
          RatingModule,
          InputTextModule,
          InputTextareaModule,
          DropdownModule,
          RadioButtonModule,
          InputNumberModule,
          DialogModule,          
          BreadcrumbModule,
          
          
  ]
})
export class ParticipationModule { }
