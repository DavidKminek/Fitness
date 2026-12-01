import { Component, inject, isDevMode, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/auth.service';
import { User } from '../../models/fitness.models';
import { FitnessService } from '../../services/fitness.service';

@Component({ selector: 'app-fitness-dashboard', imports: [FormsModule, RouterLink], templateUrl: './fitness-dashboard.component.html', styleUrl: './fitness-dashboard.component.scss' })
export class FitnessDashboardComponent {
  private readonly fitnessService = inject(FitnessService);
  protected readonly auth = inject(AuthService);
  protected readonly devMode = isDevMode();
  protected tokenStatus = '';
  private readonly router = inject(Router);
  protected readonly pouzivatelia = signal<User[]>([]);
  protected chyba = '';
  protected vybranyDatum = new Date().toISOString().slice(0, 10);

  constructor() { void this.nacitaj(); }

  protected async odhlas(): Promise<void> {
    await this.auth.odhlas();
    await this.router.navigate(['/login']);
  }

  protected async kopirujToken(): Promise<void> {
    const user = this.auth.user();
    if (!user) {
      this.tokenStatus = 'Najprv sa prihlás.';
      return;
    }
    try {
      await navigator.clipboard.writeText(await user.getIdToken());
      this.tokenStatus = 'Token je skopírovaný. Vlož ho do Swaggera.';
    } catch {
      this.tokenStatus = 'Token sa nepodarilo skopírovať. Skontroluj povolenie schránky v prehliadači.';
    }
  }

  private async nacitaj(): Promise<void> {
    try { this.pouzivatelia.set(await this.fitnessService.dajZoznamPouzivatelov()); }
    catch (error) { this.chyba = error instanceof Error ? error.message : 'Nepodarilo sa načítať členov.'; }
  }

  protected get naplanovaniPouzivatelia(): User[] {
    return this.fitnessService.dajNaplanovanychPouzivatelov(this.pouzivatelia(), this.vybranyDatum);
  }
}
