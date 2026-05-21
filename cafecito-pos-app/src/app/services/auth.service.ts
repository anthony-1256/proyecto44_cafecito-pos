/* auth.service.ts */
import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '../../environment/environment';
import { User, LoginRequest, LoginResponse } from '../models/auth.model';
import { HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class AuthService {

  private readonly TOKEN_KEY = 'pos_token';
  private readonly url = `${ environment.apiUrl }/auth`;

  /* Estado del usuario autenticado */
  currentUser = signal< User | null >( null );
  authChecked = signal< boolean >( false);

  isAuthenticated = computed(() => this.currentUser() !== null);

  isMainAdmin = computed(() =>
    this.currentUser()?.role === 'main_admin'
  );

  isAdmin = computed(() =>
    this.currentUser()?.role === 'main_admin' ||
    this.currentUser()?.role === 'admin'
  );

  isCashier = computed(() => this.currentUser()?.role === 'cashier');

  canManageUser( targetRole: User['role'] ): boolean {

    const currentRole = this.currentUser()?.role;

    if ( currentRole === 'main_admin' ) {
      return true;
    }

    if (
      currentRole === 'admin' &&
      targetRole === 'cashier'
    ) {
      return true;
    }

    return false;

  } /* end canManageUser */

  constructor(
    private http: HttpClient,
    private router: Router, 
  ) {
    this.restoreSession();
  }

  login( credentials: LoginRequest ): Observable<LoginResponse> {
    return this.http.post<LoginResponse>( `${ this.url }/login`, credentials ).pipe(
      tap( res => {
        localStorage.setItem( this.TOKEN_KEY, res.token );
        this.currentUser.set( res.user );
      })
    );
  } /* end login */

  logout(): void {
    localStorage.removeItem( this.TOKEN_KEY );
    this.currentUser.set( null );
    this.router.navigate([ '/login' ]);
  } /* end logout */

  getToken(): string | null {
    return localStorage.getItem( this.TOKEN_KEY );
  } /* end getToken */

private restoreSession(): void {  

  const token = this.getToken();

  if (!token) {
    this.authChecked.set(true);
    return;
  }

  const headers = new HttpHeaders({
    Authorization: `Bearer ${token}`
  });

  this.http.get<User>(`${this.url}/me`, { headers }).subscribe({
    next: (user) => {

      this.currentUser.set(user);
      this.authChecked.set(true);
    },

    error: () => {

      localStorage.removeItem(this.TOKEN_KEY);
      this.currentUser.set(null);
      this.authChecked.set(true);
    }
  });
}/* end restoreSession */

} /* end AuthService */
