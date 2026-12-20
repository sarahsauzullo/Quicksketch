import { Component , inject} from '@angular/core';
import { RouterLink } from '@angular/router';
import {AuthService} from '../_services/auth/auth';

@Component({
  imports: [ RouterLink],
  selector: 'app-home',
  styleUrl: './home.scss',
  templateUrl: './home.html',
})
export class Home {
  authService = inject(AuthService);
}
