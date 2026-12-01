import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { FitnessService } from '../../services/fitness.service';
import { User } from '../../models/fitness.models';

@Component({
  selector: 'app-user-detail',
  imports: [RouterLink],
  templateUrl: './user-detail.component.html',
  styleUrl: './user-detail.component.scss'
})
export class UserDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly fitnessService = inject(FitnessService);
  private readonly routeParams = toSignal(this.route.paramMap);
  protected readonly pouzivatel = signal<User | undefined>(undefined);
  protected nacitava = true;
  protected chyba = '';

  constructor() {
    void this.nacitaj(this.routeParams()?.get('id') ?? '');
  }

  private async nacitaj(id: string): Promise<void> {
    try { this.pouzivatel.set(await this.fitnessService.najdiPouzivatela(id)); }
    catch (error) { this.chyba = error instanceof Error ? error.message : 'Nepodarilo sa načítať profil.'; }
    finally { this.nacitava = false; }
  }
}
