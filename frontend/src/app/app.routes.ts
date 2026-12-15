import { Routes } from '@angular/router';
import { authGuard } from './_guards/auth-guard';
import { Draw } from './draw/draw';
import { Home } from './home/home';
import { Login } from './login/login';
import { Rankings } from './rankings/rankings';
import { Register } from './register/register';
import { SketchDetail } from './sketch-detail/sketch-detail';
import { Stats } from './stats/stats';
import { Gallery } from './gallery/gallery';

export const routes: Routes = [
  {
    path: '',
    title: 'Home | QuickSketch',
    component: Home,
  },
  {
    path: 'login',
    title: 'Login | QuickSketch',
    component: Login,
  },
  {
    path: 'register',
    title: 'Register | QuickSketch',
    component: Register,
  },
  {
    path: 'rankings',
    title: 'Classifiche | QuickSketch',
    component: Rankings,
  },
  {
    path: 'sketch/:id',
    title: 'Sketch | QuickSketch',
    component: SketchDetail,
  },
  {
    path: 'draw',
    title: 'Draw | QuickSketch',
    component: Draw,
    canActivate: [authGuard],
  },
  {
    path: 'stats',
    title: 'Le mie statistiche | QuickSketch',
    component: Stats,
    canActivate: [authGuard],
  },
  {
    path: 'gallery',
    title: 'Gallery | QuickSketch',
    component: Gallery,
  },
  {
    path: '**',
    redirectTo: '',
  },
];
