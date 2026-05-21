import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {

  private currentTheme: 'light' | 'dark' = 'light';

  constructor() {
    const savedTheme = localStorage.getItem( 'theme' ) as 'light' | 'dark' | null;

    if ( savedTheme ) {
      this.currentTheme = savedTheme;
    }

    this.applyTheme( this.currentTheme );
  }

  private applyTheme( theme: 'light' | 'dark' ): void {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  } /* end applyTheme */

  toggleTheme(): void {
    this.currentTheme = this.currentTheme === 'light' ? 'dark': 'light';
    this.applyTheme( this.currentTheme );
  } /* end toggleTheme */

  getTheme(): 'light' | 'dark' {
    return this.currentTheme;
  } /* end getTheme */



} /* end themeService */