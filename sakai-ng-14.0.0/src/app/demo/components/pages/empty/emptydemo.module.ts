import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EmptyDemoRoutingModule } from './emptydemo-routing.module';
import { EmptyDemoComponent } from './emptydemo.component';
import { FullCalendarModule } from '@fullcalendar/angular';
import { DialogModule } from 'primeng/dialog';
import { BreadcrumbModule } from 'primeng/breadcrumb';


@NgModule({
    imports: [
        CommonModule,
        EmptyDemoRoutingModule,
        DialogModule,
        FullCalendarModule,
        BreadcrumbModule,
        
    ],
    declarations: [EmptyDemoComponent]
})
export class EmptyDemoModule { }
