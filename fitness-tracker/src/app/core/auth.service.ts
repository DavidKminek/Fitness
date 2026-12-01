import { Injectable, signal } from '@angular/core';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  User
} from 'firebase/auth';
import { firebaseAuth } from '../firebase';

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly user = signal<User | null>(null);
  readonly ready: Promise<User | null>;

  constructor() {
    this.ready = new Promise((resolve) => {
      onAuthStateChanged(firebaseAuth, (user) => {
        this.user.set(user);
        resolve(user);
      });
    });
  }

  prihlas(email: string, heslo: string) {
    return signInWithEmailAndPassword(firebaseAuth, email, heslo);
  }

  registruj(email: string, heslo: string) {
    return createUserWithEmailAndPassword(firebaseAuth, email, heslo);
  }

  odhlas() {
    return signOut(firebaseAuth);
  }
}
