import { Injectable, WritableSignal, computed, effect, signal } from '@angular/core';
import { jwtDecode, JwtPayload } from 'jwt-decode';
//DA COMMENTARE
type CustomJwtPayload = JwtPayload & {
  username?: string;
};
type AuthState = {
  user: string | null;
  token: string | null;
  isAuthenticated: boolean;
};

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  authState: WritableSignal<AuthState> = signal<AuthState>(this.getInitialState());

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
  private getInitialState(): AuthState {
    const token = this.getToken();
    const decoded = this.decodeValidToken(token);
    if (!decoded) {
      return {
        user: null,
        token: null,
        isAuthenticated: false,
      };
    }
    return {
      user: decoded.username ?? this.getUser(),
      token,
      isAuthenticated: true,
    };
  }
  private decodeValidToken(token: string | null): CustomJwtPayload | null {
    if(!token) {
      return null;
    }
    try {
      const decoded = jwtDecode<CustomJwtPayload>(token);
      if(typeof decoded.exp !== 'number' || Date.now() >= decoded.exp * 1000) {
        return null;
      }
      return decoded;
    } catch (error) {
      console.error('Error decoding token:', error);
      return null;
    }
  }

  updatetoken(token: string) {
    const decoded=this.decodeValidToken(token);
    if(!decoded){
      this.logout();
      return;
    }
    this.authState.set({
      user: decoded.username ?? null,
      token,
      isAuthenticated: true,
    });
  }

  getToken() {
    return localStorage.getItem('token');
  }

  getUser() {
    return localStorage.getItem('user');
  }

  verifyToken(token: string | null): boolean {
  return this.decodeValidToken(token) !== null;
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
