import { Routes } from '@angular/router';
import { ReservasComponent } from '../componentes/reservas.component/reservas.component';

export const routes: Routes = [
  // Las rutas principales se manejan con eventos, no con router
  { 
    path: 'destinos', 
    loadComponent: () => import('../componentes/destinos.component/destinos.component').then(m => m.DestinosComponent)
  },
  //{ 
    //path: 'ofertas', 
    //loadComponent: () => import('../componentes/ofertas.component/ofertas.component').then(m => m.OfertasComponent)
  //},
  //{ 
    //path: 'contacto', 
    //loadComponent: () => import('../componentes/contacto.component/contacto.component').then(m => m.ContactoComponent)
  //},
  { 
    path: 'reservas', 
    component: ReservasComponent
  },
  { path: '**', redirectTo: '' }
];