/* guest.guard.ts */
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { toObservable } from '@angular/core/rxjs-interop';
import { filter, map, take } from 'rxjs';

export const guestGuard: CanActivateFn = () => { /* <-- ajuste pc#0022 → espera authChecked */

  const authService = inject( AuthService );
  const router = inject( Router );

  return toObservable( authService.authChecked ).pipe(
    filter( checked => checked === true ),
    take(1),
    map(() => {
      if ( authService.isAuthenticated() ) {
        router.navigate([ '/sales' ]);
        return false;
      }
      return true;
    })
  );

}; /* end guestGuard */