import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../_services/auth/auth';
import { RestBackend } from '../_services/rest-backend/rest-backend';
import { FormsModule } from '@angular/forms';

@Component({
  imports: [RouterLink, DatePipe, FormsModule],
  selector: 'app-sketch-detail',
  styleUrl: './sketch-detail.scss',
  templateUrl: './sketch-detail.html',
})
export class SketchDetail implements OnInit {
  private route = inject(ActivatedRoute);
  private restBackend = inject(RestBackend);
  authService = inject(AuthService);

  sketch = signal<any>(null);
  loading = signal(true);
  errorMessage = signal('');
  guesses = signal<any[]>([]);
  guessInput = '';
  submitting = signal(false);
  guessError = signal('');
  solution = signal<string | null>(null);

  // Computed property to check if the current user is the author of the sketch
  isAuthor = computed(() => {
    const currentSketch = this.sketch();
    const currentUser = this.authService.user();
    return !!currentSketch && !!currentUser && currentSketch.author?.username === currentUser;
  });

  won = computed(() => this.guesses().some((guess) => guess.isCorrect));
  attemptsUsed = computed(() => this.guesses().length);
  attemptsLeft = computed(() => Math.max(0, 10 - this.attemptsUsed()));
  lost = computed(() => !this.won() && this.attemptsUsed() >= 10);
  gameOver = computed(() => this.won() || this.lost());
  winningWord = computed(() => {
    if (!this.won()) {
      return null;
    }
    return (
      this.solution() ?? this.guesses().find((guess) => guess.isCorrect)?.attemptedText ?? null
    );
  });

  //ngOnInit method to fetch the sketch details based on the ID from the route parameters
  ngOnInit() {
    const sketchId = this.route.snapshot.paramMap.get('id');
    if (!sketchId) {
      this.errorMessage.set('Invalid sketch ID.');
      this.loading.set(false);
      return;
    }
    this.loadsketch(sketchId);
  }

  private loadsketch(id: string) {
    this.loading.set(true);
    this.errorMessage.set('');
    this.restBackend.getSketchById(id).subscribe({
      next: (data) => {
        this.sketch.set(data.sketch);
        this.loading.set(false);
        if (this.authService.isAuthenticated() && !this.isAuthor()) {
          this.fetchAttemps(id);
        }
      },
      error: (error) => {
        console.error('Error loading sketch:', error);
        if (error.status === 404) {
          this.errorMessage.set('Sketch not found.');
        } else {
          this.errorMessage.set('Failed to load sketch. Please try again.');
        }
        this.loading.set(false);
      },
    });
  }

  private fetchAttemps(sketchId: string) {
    this.restBackend.getGuessAttempts(sketchId).subscribe({
      next: (result) => {
        this.guesses.set(result.guesses || []);
        if (result.solution) {
          this.solution.set(result.solution);
        }
      },
      error: (error) => {
        console.error('Error fetching guess attempts:', error);
      },
    });
  }

   onSubmitGuess() {
    const currentSketch = this.sketch();
    const trimmed = this.guessInput.trim();
    if (!currentSketch || !trimmed || !this.guessInput || this.submitting() || this.gameOver()) {
      return;
    }
    this.submitting.set(true);
    this.guessError.set('');
    this.restBackend.submitGuess(currentSketch.id, trimmed).subscribe({
      next: (result) => {
        this.guesses.update((prev) => [result.guess, ...prev]);
        this.guessInput = '';
        if (result.lost && result.solution) {
          if ((result.lost || result.guess?.isCorrect) && result.solution)
            this.solution.set(result.solution);
        }
        this.submitting.set(false);
      },
      error: (error) => {
        console.error('Error submitting guess:', error);
        this.guessError.set(error.error?.message || 'Failed to submit guess. Please try again.');
        this.submitting.set(false);
      },
    });
  }
}
