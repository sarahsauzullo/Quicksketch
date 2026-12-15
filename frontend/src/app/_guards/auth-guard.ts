import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../_services/auth/auth';
//vedere se usare toastr
//authGuard is a function that checks if the user is authenticated before allowing access to a route.
export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  
  //if the user is authenticated, it returns true, allowing access to the route. Otherwise, it redirects the user to the login page.
  if(authService.isUserAuthenticated()) {
    return true;
  } else { //if the user is not authenticated, it redirects to the login page
    return router.parseUrl('/login');
  }
  
};
