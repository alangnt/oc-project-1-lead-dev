import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CountryDetailComponent } from './pages/country-detail/country-detail.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { NotFoundComponent } from './pages/not-found/not-found.component';

const routes: Routes = [
  { path: '', component: DashboardComponent, title: 'Olympic Games - Dashboard' },
  { path: 'country/:id', component: CountryDetailComponent, title: 'Olympic Games - Country' },
  { path: 'not-found', component: NotFoundComponent, title: 'Olympic Games - Not found' },
  { path: '**', component: NotFoundComponent, title: 'Olympic Games - Not found' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
