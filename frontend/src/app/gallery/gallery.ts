import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RestBackend } from '../_services/rest-backend/rest-backend';
import { AuthService } from '../_services/auth/auth';

@Component({
  imports: [RouterLink],
  selector: 'app-gallery',
  styleUrl: './gallery.scss',
  templateUrl: './gallery.html',
})
export class Gallery implements OnInit {
  private restBackend = inject(RestBackend);
  authService = inject(AuthService);
  sketches = signal<any[]>([]);
  loading = signal(true);
  errorMessage = signal('');

  ngOnInit() {
    this.fetchSketches();
  }

  fetchSketches() {
    this.loading.set(true);
    this.errorMessage.set('');

    this.restBackend.getSketches().subscribe({
      next: (data) => {
        this.sketches.set(data.sketches);
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Failed to fetch sketches:', error);
        this.errorMessage.set(
          error.error?.message || 'Failed to fetch sketches. Please try again.',
        );
        this.loading.set(false);
      },
    });
  }
}
