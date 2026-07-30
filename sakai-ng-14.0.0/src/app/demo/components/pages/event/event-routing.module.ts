import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { EventComponent } from './event.component';

const routes: Routes = [];

@NgModule({
    imports: [RouterModule.forChild([
      { path: '', component: EventComponent }
    ])],
  exports: [RouterModule]
})
export class EventRoutingModule { }