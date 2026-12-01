import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FitnessService } from '../../services/fitness.service';
import { User } from '../../models/fitness.models';

@Component({ selector: 'app-user-form', imports: [FormsModule, RouterLink], templateUrl: './user-form.component.html', styleUrl: './user-form.component.scss' })
export class UserFormComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fitnessService = inject(FitnessService);
  protected readonly idPovodnehoPouzivatela = this.route.snapshot.paramMap.get('id');
  protected readonly uprava = this.idPovodnehoPouzivatela !== null;
  protected chyba = '';
  protected pouzivatel: User = this.vytvorModel();
  protected readonly nadpis = this.uprava ? 'Upraviť používateľa' : 'Pridať používateľa';

  constructor() { if (this.idPovodnehoPouzivatela) void this.nacitaj(this.idPovodnehoPouzivatela); }

  private async nacitaj(id: string): Promise<void> {
    try {
      const existujuci = await this.fitnessService.najdiPouzivatela(id);
      if (existujuci) this.pouzivatel = { ...existujuci };
      else this.chyba = 'Používateľa sa nepodarilo nájsť.';
    } catch (error) { this.chyba = error instanceof Error ? error.message : 'Nepodarilo sa načítať profil.'; }
  }

  protected async uloz(): Promise<void> {
    const user = this.pouzivatel;
    if (!user.meno.trim() || !user.osobneCislo.trim() || !user.telCislo.trim()) {
      this.chyba = 'Vyplňte meno, osobné číslo a telefón.';
      return;
    }
    try {
      if (this.uprava) await this.fitnessService.upravPouzivatela(this.idPovodnehoPouzivatela!, user);
      else await this.fitnessService.pridajPouzivatela(user);
      await this.router.navigate(['/pouzivatel', user.osobneCislo]);
    } catch (error) { this.chyba = error instanceof Error ? error.message : 'Používateľa sa nepodarilo uložiť.'; }
  }

  private vytvorModel(): User {
    return { meno: '', datumNarodenia: '', pohlavie: '', osobneCislo: '', telCislo: '', partner: '', fitnessKarta: [], zoznamPlanovanychTreningov: [] };
  }
}
