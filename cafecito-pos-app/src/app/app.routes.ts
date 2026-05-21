/* app.routes.ts */
import { Routes } from '@angular/router';
import { authGuard, adminGuard, mainAdminGuard } from './guards/auth.guard';
import { guestGuard } from './guards/guest-guard';

export const routes: Routes = [

    /* PÚBLICA */
    {
        path: 'login',
        loadComponent: () =>
            import( './auth/login.component' ).then( m => m.LoginComponent ),
        canActivate: [ guestGuard ], /* <-- ajuste pc#0022 → redirige a sales si ya hay sesión */
        title: 'Iniciar sesion'
    },

    /* PROTEGIDAS - cualquier usuario autenticado */
        {
        path: 'sales',
        loadComponent: () =>
            import('./sale/sale-page/sale-page.component').then( m => m.SalePageComponent ),
        canActivate: [ authGuard ],
        title: 'Ventas'
    },
    {
        path: 'admin/customers',
        loadComponent: () =>
            import('./admin/admin-customers/admin-customers.component').then( m => m.AdminCustomersComponent ),
        canActivate: [ authGuard ],
        title: 'Clientes'
    },

    /* PROTEGIDAS — solo admin */
    {
        path: 'admin/products',
        loadComponent: () =>
            import('./admin/admin-products/admin-products.component').then( m => m.AdminProductsComponent ),
        canActivate: [ adminGuard ],
        title: 'Productos'
    },

    {
        path: 'admin/users',
        loadComponent: () =>
            import('./admin/admin-users/admin-users.component').then( m=> m.AdminUsersComponent ),
        canActivate: [ adminGuard ],
        title: 'Usuarios'
    },


    /* REDIRECTS */
    { path: '', redirectTo: 'sales', pathMatch: 'full' },
    { path: 'products', redirectTo: 'sales', pathMatch: 'full' },
    { path: 'checkout', redirectTo: 'sales', pathMatch: 'full' },
    { path: 'cart', redirectTo: 'sales', pathMatch: 'full' },
    { path: 'customers/new', redirectTo: 'admin/customers', pathMatch: 'full' },
    { path: '**', redirectTo: 'login' },
];