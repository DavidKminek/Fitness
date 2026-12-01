import { Injectable, inject } from '@angular/core';
import { AuthService } from '../../../core/auth.service';
import { User } from '../models/fitness.models';

@Injectable({ providedIn: 'root' })
export class FitnessService {
  private readonly auth = inject(AuthService);
  private readonly apiUrl = 'http://127.0.0.1:8001';

  async dajZoznamPouzivatelov(): Promise<User[]> {
    return this.request<User[]>('/users');
  }

  async najdiPouzivatela(osobneCislo: string): Promise<User | undefined> {
    try { return await this.request<User>(`/users/${encodeURIComponent(osobneCislo)}`); }
    catch (error) {
      if (error instanceof Error && error.message.includes('(404)')) return undefined;
      throw error;
    }
  }

  async pridajPouzivatela(pouzivatel: User): Promise<void> {
    await this.request<User>('/users', { method: 'POST', body: JSON.stringify(pouzivatel) });
  }

  async upravPouzivatela(osobneCislo: string, pouzivatel: User): Promise<void> {
    await this.request<User>(`/users/${encodeURIComponent(osobneCislo)}`, { method: 'PUT', body: JSON.stringify(pouzivatel) });
  }

  private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const user = await this.auth.ready;
    if (!user) throw new Error('Prihlásenie vypršalo. Prihláste sa znova.');
    const response = await fetch(`${this.apiUrl}${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${await user.getIdToken()}`, ...options.headers }
    });
    if (!response.ok) {
      let detail = `Požiadavka zlyhala (${response.status}).`;
      try { detail = (await response.json()).detail ?? detail; } catch { /* use fallback */ }
      throw new Error(`${detail} (${response.status})`);
    }
    if (response.status === 204) return undefined as T;
    return response.json() as Promise<T>;
  }

  dajNaplanovanychPouzivatelov(pouzivatelia: User[], datum: Date | string): User[] {
    const hladanyDatum = this.normalizujDatum(datum);
    return pouzivatelia.filter((p) => p.zoznamPlanovanychTreningov.some((d) => this.normalizujDatum(d) === hladanyDatum));
  }

  dajFitnessKartu(pouzivatelia: User[], userId: string) {
    return pouzivatelia.find((p) => p.osobneCislo === userId)?.fitnessKarta ?? [];
  }

  posliSpravuPreOverenieRezervacie(telCislo: string): string {
    return `Pripomienka tréningu bola odoslaná na číslo ${telCislo}.`;
  }

  private normalizujDatum(datum: Date | string): string {
    if (datum instanceof Date) return `${datum.getFullYear()}-${String(datum.getMonth() + 1).padStart(2, '0')}-${String(datum.getDate()).padStart(2, '0')}`;
    return datum.slice(0, 10);
  }
}
