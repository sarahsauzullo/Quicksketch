import { Component, OnInit, inject, signal } from '@angular/core';
import { RestBackend } from '../_services/rest-backend/rest-backend';
import { RouterLink } from '@angular/router';

interface BestDrawer {
  id: number;
  username: string;
  totalSketches: number;
  guessedSketches: number;
  percentage: number;
}
interface BestGuesser {
  id: number;
  username: string;
  wordsGuessed: number;
}

@Component({
  imports: [RouterLink],
  selector: 'app-rankings',
  styleUrl: './rankings.scss',
  templateUrl: './rankings.html',
})
export class Rankings {
  drawers = signal<BestDrawer[]>([]);
  guessers = signal<BestGuesser[]>([]);
  loadingDrawers = signal(true);
  loadingGuessers = signal(true);
  drawersErrorMessage = signal('');
  guessersErrorMessage = signal('');

  private restBackend = inject(RestBackend);

  ngOnInit() {
    this.loadBestDrawers();
    this.loadBestGuessers();
  }

  loadBestDrawers() {
    this.restBackend.getBestDrawers().subscribe({
      next: (data) => {
        this.drawers.set(data);
        this.loadingDrawers.set(false);
      },
      error: (error) => {
        console.error('Failed to fetch best drawers:', error);
        this.drawersErrorMessage.set(
          error.error?.message || 'Failed to fetch best drawers. Please try again.',
        );
        this.loadingDrawers.set(false);
      },
    });
  }
  loadBestGuessers() {
    this.restBackend.getBestGuessers().subscribe({
      next: (data) => {
        this.guessers.set(data);
        this.loadingGuessers.set(false);
      },
      error: (error) => {
        console.error('Failed to fetch best guessers:', error);
        this.guessersErrorMessage.set(
          error.error?.message || 'Failed to fetch best guessers. Please try again.',
        );
        this.loadingGuessers.set(false);
      },
    });
  }
}
