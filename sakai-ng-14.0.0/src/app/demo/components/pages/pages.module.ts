import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PagesRoutingModule } from './pages-routing.module';
import { EmployesComponent } from './employes/employes.component';
import { EmployesModule } from './employes/employes.module';
import { FullCalendarModule } from '@fullcalendar/angular';

import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';

// Register plugins directly in the component or module where FullCalendar is used
const fullCalendarPlugins = [
    dayGridPlugin,
    timeGridPlugin,
    interactionPlugin
];





@NgModule({
    declarations: [
  
   
  
  ],
    imports: [
        CommonModule,
        PagesRoutingModule,
        EmployesModule,
        FullCalendarModule 
    ]
})
export class PagesModule { }
