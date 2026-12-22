import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
// payload sent to the backend for login and register requests
export interface LoginRequest {
  username: string;
  password: string;
}
export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}
//Expected response from the backend for login and register requests
export interface LoginResponse {
  message: string;
  token: string;
  user: {
    id: number;
    username: string;
    email: string;
  };
}
export interface RegisterResponse {
  message: string;
  user: {
    id: number;
    username: string;
    email: string;
  };
}
export interface MyStats {
  totalSketchesCreated: number;
  wordsGuessed: number;
  attemptsUsedToGuess: number;
  wordsNotGuessed: number;
}
export interface BestDrawer {
  id: number;
  username: string;
  totalSketches: number;
  guessedSketches: number;
  percentage: number;
}
export interface BestGuesser {
  id: number;
  username: string;
  wordsGuessed: number;
}

@Injectable({
  providedIn: 'root',
})
export class RestBackend {
  //base URL for the backend API
  private url = 'http://localhost:3000/api';

  //Default HTTP headers for JSON requests
  private httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json',
    }),
  };

  constructor(private http: HttpClient) {}

  //--AUTHENTICATION--

  //authenticate the user and receive a JWT token along with user details
  login(loginrequest: LoginRequest) {
    return this.http.post<LoginResponse>(`${this.url}/auth/login`, loginrequest, this.httpOptions);
  }

  //register a new user
  register(registerRequest: RegisterRequest) {
    return this.http.post<RegisterResponse>(
      `${this.url}/auth/register`,
      registerRequest,
      this.httpOptions,
    );
  }

  // --WORDS--
  getRandomWord() {
    return this.http.get<{ word: any }>(`${this.url}/words/random`);
  }

  //--SKETCH--
  getSketches() {
    return this.http.get<{ sketches: any[] }>(`${this.url}/sketches`);
  }
  getSketchById(id: number | string) {
    return this.http.get<{ sketch: any }>(`${this.url}/sketches/${id}`);
  }
  createSketch(sketchData: { wordId: number; image: string }) {
    return this.http.post<any>(`${this.url}/sketches`, sketchData, this.httpOptions);
  }

  //--GUESS--
  submitGuess(sketchId: number | string, attemptedText: string) {
    return this.http.post<any>(
      `${this.url}/sketches/${sketchId}/guesses`,
      { attemptedText: attemptedText },
      this.httpOptions,
    );
  }

  //--STATISTICS E RANKINGS--

  getBestDrawers() {
    return this.http.get<any[]>(`${this.url}/stats/ranking/drawers`);
  }

  getBestGuessers() {
    return this.http.get<any[]>(`${this.url}/stats/ranking/guessers`);
  }

  getMyStats() {
    return this.http.get<any>(`${this.url}/stats/my-stats`);
  }
  getGuessAttempts(sketchId: number | string) {
    return this.http.get<{ guesses: any[]; solution?: string }>(
      `${this.url}/sketches/${sketchId}/guesses`,
    );
  }
}
