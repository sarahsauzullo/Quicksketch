import { Component, ElementRef, OnDestroy, OnInit, ViewChild, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { RestBackend } from '../_services/rest-backend/rest-backend';

@Component({
  imports: [],
  selector: 'app-draw',
  styleUrl: './draw.scss',
  templateUrl: './draw.html',
})
export class Draw implements OnInit, OnDestroy {
  private restBackend = inject(RestBackend);
  private router = inject(Router);

  @ViewChild('sketchCanvas', { static: false }) canvasRef!: ElementRef<HTMLCanvasElement>;

  currentWord = signal<any>(null);
  loadingWord = signal(true);
  isDrawing = signal(false);
  timeLeft = signal(60);
  errorMessage = signal('');
  saving = signal(false);
  isEraser=signal(false);
  canUndo=signal(false);
  canRedo=signal(false)
  
  private undoStack: ImageData[] = [];
  private redoStack: ImageData[] = [];
  private ctx: CanvasRenderingContext2D | null = null;
  private painting = false;
  private timerId: ReturnType<typeof setInterval> | null = null;
  brushColor = '#000000';
  brushSize = 4;

  ngOnInit() {
    this.fetchRandomWord();
  }

  fetchRandomWord() {
    this.loadingWord.set(true);
    this.errorMessage.set('');
    this.restBackend.getRandomWord().subscribe({
      next: (data) => {
        this.currentWord.set(data.word);
        this.loadingWord.set(false);
      },
      error: (error) => {
        console.error('Error fetching random word:', error);
        this.errorMessage.set('Failed to fetch random word. Please try again.');
        this.loadingWord.set(false);
      },
    });
  }
  startGame() {
    if (!this.currentWord()) return;
    this.isDrawing.set(true);
    this.timeLeft.set(60);
    this.errorMessage.set('');
    

    setTimeout(() => {
      const canvas = this.canvasRef.nativeElement;
      this.ctx = canvas.getContext('2d');
      if (this.ctx) {
        this.ctx.fillStyle = '#FFFFFF';
        this.undoStack = [];
        this.redoStack = [];
        this.updateHistoryState();
        this.isEraser.set(false);
        this.ctx.fillRect(0, 0, canvas.width, canvas.height);
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';
      }
      this.startTimer();
    });
  }

  private startTimer() {
    this.stopTimer();
    this.timerId = setInterval(() => {
      const nextTime = this.timeLeft() - 1;
      this.timeLeft.set(nextTime);
      if (nextTime <= 0) {
        this.stopTimer();
        this.submitSketch();
      }
    }, 1000);
  }

  private stopTimer() {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  startDrawing(event: MouseEvent) {
    if (!this.ctx || this.timeLeft() <= 0) return;
    this.saveSnapshot();
    this.painting = true;
    const { x, y } = this.getCoords(event);
    this.ctx.beginPath();
    this.ctx.moveTo(x, y);
  }
  draw(event: MouseEvent) {
    if (!this.painting || !this.ctx) return;
    const { x, y } = this.getCoords(event);
    this.ctx.strokeStyle = this.isEraser() ? '#FFFFFF' : this.brushColor;
    this.ctx.lineWidth = this.brushSize;
    this.ctx.lineTo(x, y);
    this.ctx.stroke();
  }
  stopDrawing() {
    if (!this.ctx) return;
    this.painting = false;
    this.ctx.closePath();
  }
  private getCoords(event: MouseEvent) {

    const canvas = this.canvasRef.nativeElement;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (event.clientX - rect.left)*scaleX,
      y: (event.clientY - rect.top)*scaleY,
    };
  }
  clearCanvas() {
    if (!this.ctx) return;
    this.saveSnapshot();
    const canvas = this.canvasRef.nativeElement;
    this.ctx.clearRect(0, 0, canvas.width, canvas.height);
    this.ctx.fillStyle = '#FFFFFF';
    this.ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  submitSketch() {
    if (this.saving() || !this.currentWord()) return;
    this.stopTimer();
    this.saving.set(true);
    const image = this.canvasRef.nativeElement.toDataURL('image/png');

    this.restBackend
      .createSketch({
        wordId: this.currentWord().id,
        image: image,
      })
      .subscribe({
        next: () => {
          void this.router.navigate(['/gallery']);
        },
        error: (error) => {
          console.error('Error submitting sketch:', error);
          this.errorMessage.set(
            error.error?.description ||
              error.error?.message ||
              'Failed to submit sketch. Please try again.',
          );
          this.saving.set(false);
        },
      });
  }
  private saveSnapshot() {
    if (!this.ctx) return;
    const canvas = this.canvasRef.nativeElement;
    if(this.undoStack.length >= 30) {
      this.undoStack.shift(); // Remove the oldest snapshot if we exceed the limit
    }
    this.undoStack.push(this.ctx.getImageData(0, 0, canvas.width, canvas.height));
    this.redoStack = []; // Clear redo stack on new action
    this.updateHistoryState();
  }

  private updateHistoryState() {
    this.canUndo.set(this.undoStack.length > 0);
    this.canRedo.set(this.redoStack.length > 0);
  }

 undo() {
  if (!this.ctx) return;
  const previous = this.undoStack.pop();
  if (!previous) return;

  const canvas = this.canvasRef.nativeElement;
  this.redoStack.push(this.ctx.getImageData(0, 0, canvas.width, canvas.height));
  this.ctx.putImageData(previous, 0, 0);
  this.updateHistoryState();
}

redo() {
  if (!this.ctx) return;
  const next = this.redoStack.pop();
  if (!next) return;

  const canvas = this.canvasRef.nativeElement;
  this.undoStack.push(this.ctx.getImageData(0, 0, canvas.width, canvas.height));
  this.ctx.putImageData(next, 0, 0);
  this.updateHistoryState();
}

  toggleEraser() {
    this.isEraser.set(!this.isEraser());
  }

  ngOnDestroy() {
    this.stopTimer();
  }
}
