/* permission.service.ts */
import { inject, Injectable } from '@angular/core';
import { AuthService } from '../../services/auth.service';

@Injectable({
  providedIn: 'root',
})
export class PermissionService {

  constructor( private authService: AuthService )
  {}

  private get currentRole(): 'main_admin' | 'admin' | 'cashier' | null {
    return this.authService.currentUser()?.role ?? null;
  } /* end getCurrentRole */

  private hasSpecialRule(
    currentRole: string,
    action: string,
    targetRole: string
  ): boolean {

    // Aquí puedes meter lógica tipo:
    // - no permitir editar usuario activo bajo ciertas condiciones
    // - restricciones por negocio
    // - validaciones de estado

    return false;

  } /* end hasSpecialRule */

  can(
    action: 'sell' |
      'customer_create' | 'customer_update' | 'customer_delete' |
      'product_create' | 'product_edit' | 'product_toggle' | 'product_delete' |
      'user_view' | 'user_create_cashier' | 'user_edit_any' | 'user_delete' | 'user_toggle_cashier' | 'user_create_admin' | 'user_toggle_admin' | 'user_update_password'
  ): boolean {

    const currentRole = this.currentRole;

    if (!currentRole) return false;

    /* 📦 REGLA PRINCIPAL (POLICY) */
    return this.policy[currentRole]?.[action] ?? false;

  } /* end can */

  private readonly policy: Record<
    'main_admin' | 'admin' | 'cashier',
    Record<
      'sell' | 
    'customer_create' | 'customer_update' | 'customer_delete' |
    'product_create' | 'product_edit' | 'product_toggle' | 'product_delete' |
    'user_view' | 'user_create_cashier' | 'user_edit_any' | 'user_delete' |
    'user_toggle_cashier' | 'user_create_admin' | 'user_toggle_admin' |
    'user_update_password',
    boolean
  > 
  > = {
    main_admin: {
      sell: true,
      customer_create: true,
      customer_update: true,
      customer_delete: true,
      product_create: true,
      product_edit: true,
      product_toggle: true,
      product_delete: true,
      user_view: true,
      user_create_cashier: true,
      user_edit_any: true,
      user_delete: true,
      user_toggle_cashier: true,
      user_create_admin: true,
      user_toggle_admin: true,
      user_update_password: true
    },

    admin: {
      sell: true,
      customer_create: true,
      customer_update: true,
      customer_delete: true,
      product_create: true,
      product_edit: true,
      product_toggle: true,
      product_delete: true,
      user_view: true,
      user_create_cashier: true,
      user_edit_any: false,
      user_delete: false,
      user_toggle_cashier: true,
      user_create_admin: false,
      user_toggle_admin: false,
      user_update_password: false
    },

    cashier: {
      sell: true,
      customer_create: true,
      customer_update: true,
      customer_delete: true,
      product_create: false,
      product_edit: false,
      product_toggle: false,
      product_delete: false,
      user_view: false,
      user_create_cashier: false,
      user_edit_any: false,
      user_delete: false,
      user_toggle_cashier: false,
      user_create_admin: false,
      user_toggle_admin: false,
      user_update_password: false
    }
  } as const; /* end policy */

} /* end PermissionService */
