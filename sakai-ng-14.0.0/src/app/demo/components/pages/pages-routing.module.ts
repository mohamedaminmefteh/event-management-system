import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

@NgModule({
    imports: [RouterModule.forChild([
        { path: 'crud', loadChildren: () => import('./crud/crud.module').then(m => m.CrudModule) },
        { path: 'participation', loadChildren: () => import('./participation/participation.module').then(m => m.ParticipationModule) },
        { path: 'empty', loadChildren: () => import('./empty/emptydemo.module').then(m => m.EmptyDemoModule) },
        { path: 'timeline', loadChildren: () => import('./timeline/timelinedemo.module').then(m => m.TimelineDemoModule) },
        { path: 'event', loadChildren: () => import('./event/event.module').then(m => m.EventModule) },
        { path: 'employes', loadChildren: () => import('./employes/employes.module').then(m => m.EmployesModule) },
        { path: 'reservation', loadChildren: () => import('./reservation/reservation.module').then(m => m.ReservationModule) },

        





    ])],
    exports: [RouterModule]
})
export class PagesRoutingModule { }
