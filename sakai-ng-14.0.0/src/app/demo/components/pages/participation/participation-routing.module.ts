import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ParticipationComponent } from './participation.component';

const routes: Routes = [];

@NgModule({
    imports: [RouterModule.forChild([
      { path: '', component: ParticipationComponent }
    ])],
  exports: [RouterModule]
})
export class ParticipationRoutingModule { }
