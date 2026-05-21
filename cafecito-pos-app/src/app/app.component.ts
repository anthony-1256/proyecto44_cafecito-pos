/* app.component.ts */
/* NOTA: PUNTO MAS ALTO DEL RENDERIZADO */
import { AsyncPipe, CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet, Router } from '@angular/router';

import { ToastService } from './shared/services/toast.service';
import { AuthService } from './services/auth.service';
import { PermissionService } from './shared/services/permission.service';
import { ThemeService } from './shared/services/theme.service';

@Component({
    selector: 'app-root',
    standalone: true,
    imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    AsyncPipe
],
    templateUrl: './app.html',
})
export class AppComponent {

    constructor(
        public toastService: ToastService,
        public authService: AuthService,
        public permissionService: PermissionService,
        private themeService: ThemeService,
        private router: Router
    ) {}

    toggleTheme(): void {
        this.themeService.toggleTheme();
    } /* end toggleTheme */

    get currentTheme(): 'light' | 'dark' {
        return this.themeService.getTheme();
    } /* end currentTheme */

    logout(): void {
        this.authService.logout();
    } /* end logout */

} /* end AppComponent */