import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../_services/auth/auth';
import { RestBackend } from '../_services/rest-backend/rest-backend';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-login',
  styleUrl: './login.scss',
  templateUrl: './login.html',
})
export class Login {
  private router = inject(Router);
  private authService = inject(AuthService);
  private restBackend = inject(RestBackend);

  submitted = false;
  errorMessage = '';
  
  loginForm = new FormGroup({
    username: new FormControl('', [Validators.required]),
    password: new FormControl('', [Validators.required, Validators.minLength(6)]),
  });

  handleLogin() {
    this.submitted = true;
    this.errorMessage = '';

    if (this.loginForm.invalid) {
      return;
    }

    this.restBackend.login({ 
      username: this.loginForm.value.username as string,
       password: this.loginForm.value.password as string 
      }).subscribe({
      next: (response) => {
        this.authService.updatetoken(response.token);
      },
      error: (error) => {
        this.errorMessage= error.error?.message || ' Credentials are invalid. Try again.';
      },
      complete: () => {
         void this.router.navigateByUrl('/gallery');
      }, 
    });
  }
}
