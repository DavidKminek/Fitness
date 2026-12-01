import { Routes } from '@angular/router';
import { FitnessDashboardComponent } from './features/fitness/pages/fitness-dashboard/fitness-dashboard.component';
import { NotFoundComponent } from './pages/not-found/not-found.component';
import { UserDetailComponent } from './features/fitness/pages/user-detail/user-detail.component';
import { UserFormComponent } from './features/fitness/pages/user-form/user-form.component';
import { AuthComponent } from './pages/auth/auth.component';
import { authGuard } from './core/auth.guard';

export const routes: Routes = [
	{ path: 'login', component: AuthComponent, title: 'Prihlásenie' },
	{ path: 'register', component: AuthComponent, title: 'Registrácia' },
	{ path: '', component: FitnessDashboardComponent, canActivate: [authGuard], title: 'Fitness Tracker' },
	{ path: 'pouzivatel/novy', component: UserFormComponent, canActivate: [authGuard], title: 'Nový používateľ' },
	{ path: 'pouzivatel/:id/upravit', component: UserFormComponent, canActivate: [authGuard], title: 'Upraviť používateľa' },
	{ path: 'pouzivatel/:id', component: UserDetailComponent, canActivate: [authGuard], title: 'Detail používateľa' },
	{ path: '**', component: NotFoundComponent, title: 'Stránka sa nenašla' }
];

