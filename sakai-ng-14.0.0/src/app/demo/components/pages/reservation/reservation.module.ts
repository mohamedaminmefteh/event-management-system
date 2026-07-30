// src/app/demo/components/pages/reservation/reservation.module.ts

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReservationComponent } from './reservation.component';
import { ReservationRoutingModule } from './reservation-routing.module';
import { FormsModule } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { CalendarModule } from 'primeng/calendar';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DialogModule } from 'primeng/dialog';
import { DataViewModule } from 'primeng/dataview';
import { SplitButtonModule } from 'primeng/splitbutton';
import { DropdownModule } from 'primeng/dropdown';
import { RatingModule } from 'primeng/rating';
import { InputSwitchModule } from 'primeng/inputswitch';
import { TimelineModule } from 'primeng/timeline';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { BreadcrumbModule } from 'primeng/breadcrumb';  // Importez BreadcrumbModule
import { GalleriaModule } from 'primeng/galleria';






@NgModule({
  declarations: [ReservationComponent],

  imports: [
    CommonModule,
    ReservationRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    CalendarModule,
    ButtonModule,
    InputTextModule,
    DialogModule,
    DataViewModule,
    SplitButtonModule,
    DropdownModule,
    RatingModule,
    InputSwitchModule,
    TimelineModule,
    InputTextareaModule,
    BreadcrumbModule,
    GalleriaModule
  ]
})
export class ReservationModule { }
