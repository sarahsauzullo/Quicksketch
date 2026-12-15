import { Injectable, WritableSignal, computed, effect, signal } from '@angular/core';
import { jwtDecode } from 'jwt-decode';
//DA COMMENTARE

type AuthState = {
  user: string | null;
  token: string | null;
  isAuthenticated: boolean;
};

@Injectable({
  providedIn: 'root',
})

export class AuthService {
  authState: WritableSignal<AuthState> = signal<AuthState>({
    user: this.getUser(),
    token: this.getToken(),
    isAuthenticated: this.verifyToken(this.getToken()),
  });

  user = computed(() => this.authState().user);
  token = computed(() => this.authState().token);
  isAuthenticated = computed(() => this.authState().isAuthenticated);

  constructor() {
    effect(() => {
      const token = this.authState().token;
      const user = this.authState().user;

      if (token !== null) {
        localStorage.setItem('token', token);
      } else {
        localStorage.removeItem('token');
      }
      if (user !== null) {
        localStorage.setItem('user', user);
      } else {
        localStorage.removeItem('user');
      }
    });
  }

   updatetoken(token: string) {
    const decodedToken: any = jwtDecode(token);
    const user = decodedToken.username;
    this.authState.set({
      user: user,
      token: token,
      isAuthenticated: this.verifyToken(token),
    });
  }

   getToken() {
    return localStorage.getItem('token');
  }

   getUser() {
    return localStorage.getItem('user');
  }

   verifyToken(token: string | null): boolean {
    if (token !== null) {
      try {
        const decodedToken = jwtDecode(token) as any;
        const expiration = decodedToken.exp;
        if (expiration == undefined || Date.now() >= expiration * 1000) {
          return false;
        } else {
          return true;
        }
      } catch (error) {
        console.error('Error decoding token:', error);
        return false;
      }
    }
    return false;
  }
  isUserAuthenticated(): boolean {
    return this.verifyToken(this.getToken());
  }
  logout() {
    this.authState.set({
      user: null,
      token: null,
      isAuthenticated: false,
    });
  }
}
