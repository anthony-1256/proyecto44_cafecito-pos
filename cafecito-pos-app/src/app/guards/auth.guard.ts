/* auth.guard.ts */
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { toObservable } from '@angular/core/rxjs-interop';
import { filter, map, take } from 'rxjs';

export const authGuard: CanActivateFn = ( route, state ) => {

    const authService = inject( AuthService );
    const router = inject( Router );

    return toObservable( authService.authChecked ).pipe(
        filter( checked => checked === true ),
        take(1),
        map(() => {
            if ( !authService.isAuthenticated()) {
                router.navigate([ '/login' ]);
                return false;
            }
            return true;
        })
    );

}; /* end authGuard */

export const adminGuard: CanActivateFn = ( route, state ) => {

    const authService = inject( AuthService );
    const router = inject( Router );

    return toObservable( authService.authChecked ).pipe(
        filter( checked => checked ===true ),
        take(1),
        map(() => {
            if ( !authService.isAuthenticated()) {
                router.navigate([ '/login' ]);
                return false;
            }
            if ( !authService.isAdmin()) {
                router.navigate([ '/sales' ]);
                return false;
            }
            return true;
        })
    );
    
}; /* end adminGuard */

export const mainAdminGuard: CanActivateFn = ( route, state ) => {
    const authService = inject( AuthService );
    const router = inject( Router );

    return toObservable( authService.authChecked ).pipe(
        filter( checked => checked === true ),
        take(1),
        map(() => {
        if ( !authService.isAuthenticated()) {
            router.navigate([ '/login' ]);
            return false;
        }
        if ( !authService.isMainAdmin()) {
            router.navigate([ '/sales' ]);
            return false;
        }
        return true;
        })
    );
}; /* end mainAdminGuard */