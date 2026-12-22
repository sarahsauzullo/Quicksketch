import { Component, OnInit, signal, computed, inject } from '@angular/core';
import { RestBackend, MyStats  } from '../_services/rest-backend/rest-backend';

@Component({
  imports: [],
  selector: 'app-stats',
  styleUrl: './stats.scss',
  templateUrl: './stats.html',
})
export class Stats implements OnInit {
  private readonly restBackend = inject(RestBackend);
  stats = signal<MyStats | null>(null);
  loading = signal(true);
  errorMessage = signal('');
  
  averageAttempts = computed(() => {
    const s = this.stats();
    if(!s|| s.wordsGuessed === 0){
      return 0;
    }else{
      return (s.attemptsUsedToGuess / s.wordsGuessed).toFixed(1);
    }
  });

  ngOnInit(): void {
    this.loadMyStats();
  }

  loadMyStats() {
    this.restBackend.getMyStats().subscribe({
      next: (data) => {
        this.stats.set(data);
        this.loading.set(false);
      },
      error: (error) => {
        this.errorMessage.set(error.error?.message || 'Error loading stats');
        console.error('Failed to fetch stats:', error);
        this.loading.set(false);
      }
    });
  }
}
