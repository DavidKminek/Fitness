import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FirebaseError } from 'firebase/app';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-auth', imports: [FormsModule, RouterLink],
  template: `
    <main class="auth-page"><form class="auth-card" (ngSubmit)="odosli()">
      <p class="eyebrow">PULSETRACK · FITNESS KLUB</p>
      <h1>{{ registracia ? 'Vytvoriť účet' : 'Prihlásenie' }}</h1>
      <p class="intro">{{ registracia ? 'Zaregistruj sa a začni používať svoj fitness tracker.' : 'Prihlás sa do svojho fitness účtu.' }}</p>
      <label>E-mail<input type="email" name="email" [(ngModel)]="email" autocomplete="email" required /></label>
      <label>Heslo<input type="password" name="password" [(ngModel)]="heslo" [attr.autocomplete]="registracia ? 'new-password' : 'current-password'" minlength="6" required /></label>
      @if (chyba) { <p class="error" role="alert">{{ chyba }}</p> }
      <button type="submit" [disabled]="odosielam">{{ odosielam ? 'Čakajte…' : (registracia ? 'Zaregistrovať sa' : 'Prihlásiť sa') }}</button>
      <p class="switch">{{ registracia ? 'Už máte účet?' : 'Ešte nemáte účet?' }} <a [routerLink]="registracia ? '/login' : '/register'">{{ registracia ? 'Prihláste sa' : 'Zaregistrujte sa' }}</a></p>
    </form></main>
  `,
  styles: [`
    :host { display:block; min-height:100vh; background:#f5f8f5; color:#17211c; }
    .auth-page { min-height:100vh; display:grid; place-items:center; padding:24px; }
    .auth-card { box-sizing:border-box; width:min(100%,430px); padding:36px; border:1px solid #e3ebe4; border-radius:20px; background:white; box-shadow:0 12px 40px #203b2910; }
    .eyebrow { margin:0 0 10px; color:#177245; font-size:.72rem; font-weight:800; letter-spacing:.14em; }
    h1 { margin:0 0 8px; font-size:2rem; letter-spacing:-.04em; }
    .intro { margin:0 0 26px; color:#68766d; }
    label { display:grid; gap:7px; margin:16px 0; font-size:.9rem; font-weight:700; }
    input { box-sizing:border-box; width:100%; padding:12px; border:1px solid #d8e2da; border-radius:9px; font:inherit; }
    button { width:100%; margin-top:8px; padding:13px; border:0; border-radius:10px; background:#177245; color:white; font:inherit; font-weight:700; cursor:pointer; }
    button:disabled { opacity:.65; cursor:wait; }
    .error { color:#b42318; font-size:.9rem; }
    .switch { margin:20px 0 0; text-align:center; color:#68766d; font-size:.9rem; }
    a { color:#177245; font-weight:700; }
    @media(max-width:480px) { .auth-card { padding:26px 22px; } }
  `]
})
export class AuthComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  protected readonly registracia = this.router.url.startsWith('/register');
  protected email = '';
  protected heslo = '';
  protected chyba = '';
  protected odosielam = false;

  async odosli(): Promise<void> {
    this.chyba = '';
    this.odosielam = true;
    try {
      if (this.registracia) await this.auth.registruj(this.email.trim(), this.heslo);
      else await this.auth.prihlas(this.email.trim(), this.heslo);
      const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
      await this.router.navigateByUrl(returnUrl?.startsWith('/') ? returnUrl : '/');
    } catch (error) { this.chyba = this.prelozChybu(error); }
    finally { this.odosielam = false; }
  }

  private prelozChybu(error: unknown): string {
    const code = error instanceof FirebaseError ? error.code : '';
    if (['auth/invalid-credential', 'auth/user-not-found', 'auth/wrong-password'].includes(code)) return 'Nesprávny e-mail alebo heslo.';
    if (code === 'auth/email-already-in-use') return 'Tento e-mail už má vytvorený účet.';
    if (code === 'auth/weak-password') return 'Heslo musí mať aspoň 6 znakov.';
    if (code === 'auth/invalid-email') return 'Zadajte platnú e-mailovú adresu.';
    if (code === 'auth/too-many-requests') return 'Príliš veľa pokusov. Skúste to neskôr.';
    return 'Pri overovaní účtu nastala chyba. Skúste to znova.';
  }
}
