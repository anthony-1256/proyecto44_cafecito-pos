/* admin-users.component.ts */
import { CommonModule } from '@angular/common';
import { Component, OnInit, signal, inject } from '@angular/core';

import { User } from '../../models/auth.model';

import {
  UserService
} from '../../services/user.service';

import { PaginationComponent } from '../../shared/utils/pagination/pagination.component';
import { FormsModule } from '@angular/forms';
import { UserFormComponent } from '../../users/user-form/user-form.component';
import { ToastService } from '../../shared/services/toast.service';
import { AuthService } from '../../services/auth.service';
import { PermissionService } from '../../shared/services/permission.service';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    PaginationComponent,
    UserFormComponent
  ],
  template: `

    <div class="stack">

      <div class="row-between">
        <!-- header-content -->
        <div style="display: flex; justify-content: left; align-items: center; gap: 15px">
          <h1>Administrar usuarios</h1>
          <p class="muted" style="margin: 0;">
            Gestiona usuarios, roles y accesos del sistema.
          </p>
        </div> <!-- end header-content -->
      </div> <!--  end row-between -->

      <!-- SEARCH USERS -->
      <div class="admin-toolbar" style="padding: 4px 12px; min-height: 55px; display: flex; justify-content: space-around; align-items: center;">
        
        <div class="col-md-5" style="display: flex; justify-content: start;
          align-items: center; gap: 10px;">

          <input
            class="input"
            style="width: 65%;"
            type="text"
            placeholder="Buscar usuario por nombre o email..."
            [ngModel]="query()"
            (ngModelChange)="onSearch($event)" />
            
          <span class="muted" style="font-size: 13px">
            {{ users().length }} de {{ total() }} usuario(s)
          </span>

        </div> <!-- end col-md-5 -->

        <div class="col-md-7">          
          <!-- PAGINATION -->
          <app-pagination
            [page]="page()"
            [totalPages]="totalPages()"
            [limit]="limit()"
            (pageChange)="onPageChange($event)"
            (limitChange)="onLimitChange($event)">                  
          </app-pagination>

        </div> <!-- end col-md-7 -->
      </div> <!-- end toolbar -->
    </div> <!-- end stack -->

    <!-- CARGA DE DATOS -->
    @if ( loading() ) {
      <div class="empty-state">
        <p>Cargando usuarios...</p>
      </div>

    } @else if ( loadError() ) {
      <div class="alert alert-error">
        {{ loadError() }}
      </div>

    } @else {      
      <div class="row"
        style="
          margin-top: 10px;
          height: calc(100vh - 170px);
          overflow: hidden;">

        @if ( canViewUsers() ) {
          <!-- IZQUIERDA - TABLA DE USUARIOS -->
          <div class="col-md-8">

            <!-- table container -->
            <div style="
              max-height: calc(100vh - 220px);
              overflow-y: auto;
              overflow-x: hidden;
              position: relative;">
              <table
                class="table"
                style="
                  table-layout: fixed;
                  width: 100%;">

                <thead>
                  <tr>

                    <th
                      (click)="setSort( 'createdAt' )"
                      class="text-center"
                      style="
                        width: 18%; position: sticky; top: 0; background: var(--bg-muted);
                        z-index: 1; cursor: pointer; user-select: none;
                        font-size: 12px; padding: 8px 6px;">
                      Registrado
                      @if ( sortField() === 'createdAt' ) {
                        {{ sortDirection() === 'asc' ? '↑' : '↓' }}
                      }
                    </th>
                    
                    <th
                      (click)="setSort( 'role' )"
                      class="text-center"
                      style="
                        width: 14%; position: sticky; top: 0; background: var(--bg-muted);
                        z-index: 1; cursor: pointer; user-select: none;
                        font-size: 12px; padding: 8px 6px;">
                      Rol
                      @if ( sortField() === 'role' ) {
                        {{ sortDirection() === 'asc' ? '↑' : '↓' }}
                      }
                    </th>

                    <th
                      (click)="setSort( 'name' )"
                      class="text-center"
                      style="
                        width: 20%; position: sticky; top: 0; background: var(--bg-muted);
                        z-index: 1; cursor: pointer; user-select: none;
                        font-size: 12px; padding: 8px 6px;">
                      Nombre
                      @if ( sortField() === 'name' ) {
                        {{ sortDirection() === 'asc' ? '↑' : '↓' }}
                      }
                    </th>

                    <th
                      (click)="setSort('email')"
                      class="text-center"
                      style="
                        width: 30%; position: sticky; top: 0; background: var(--bg-muted);
                        z-index: 1; cursor: pointer; user-select: none;
                        font-size: 12px; padding: 8px 6px;">
                      Email
                      @if ( sortField() === 'email' ) {
                        {{ sortDirection() === 'asc' ? '↑' : '↓' }}
                      }
                    </th>

                    <th
                      class="text-center"
                      style="
                        width: 18%; position: sticky; top: 0; background: var(--bg-muted);
                        z-index: 1; user-select: none; 
                        font-size: 12px; padding: 8px 6px;">
                      Acciones
                    </th>

                  </tr>
                </thead> <!-- end thead -->

                <tbody
                    style="
                      font-size: 12px;
                      line-height: 1.2;">
                    @for ( user of users(); track user._id ) {                    
                      <tr>
                  
                        <td
                          class="muted"
                          style="padding: 6px;">
                          {{ user.createdAt | date:'yyyy/MM/dd HH:mm:ss' }}
                        </td>

                        <td style="padding: 6px; text-align: center;">
                          <strong>{{ user.role }}</strong>
                        </td>

                        <td                        
                          style="padding: 6px;">
                          {{ user.name }}
                        </td>

                        <td
                          class="muted"
                          style="padding: 6px;">
                          {{ user.email }}
                        </td>

                        <td
                          class="text-center"
                          style="padding: 6px;  text-align: center;">

                          <!-- table actions -->
                          <div
                            style="
                              display: flex;
                              gap: 6px;
                              justify-content: center;
                              align-items: center;">

                            @if ( canEditUser( user ) ) {
                              <button
                                class="btn btn-primary btn-sm"
                                title="Editar"
                                (click)="openEdit(user)"
                                [disabled]="showFormUser()">
                                📝
                              </button>                            
                            }
                            
                            @if ( canToggleUser( user ) ) {                              
                              <button
                              class="btn btn-sm"
                              [class.btn-warning]="user.isActive"
                              [class.btn-success]="!user.isActive"
                                [title]="user.isActive ? 'Desactivar' : 'Activar'"
                                (click)="toggleStatus(user)"
                                [disabled]="showFormUser()">
                                {{ user.isActive ? '🔓' : '✅' }}
                              </button>
                            }

                            @if ( canDeleteUser( user ) ) {
                              <button
                                class="btn btn-danger btn-sm"
                                title="Eliminar"
                                (click)="askDelete(user)"
                                [disabled]="showFormUser()">
                                🗑️
                              </button>
                            }

                          </div> <!-- end table actions -->                        
                        </td>

                      </tr>
                    }
                </tbody> <!-- end tbody -->

              </table> <!-- end table -->
            </div> <!-- end table container -->
          </div> <!-- end col-md-8 -->
        } @else {
          <div class="col-md-8">
            <div class="empty-state">
              <h3>No autorizado</h3>
              <p class="muted">No tienes permiso para ver la gestión de usuarios.</p>
            </div>
          </div>
        }
        
        <!-- DERECHA - MODAL DE AGREGAR TIPO DE USUARIO -->
        <div class="col-md-4"
          style="
            height: 100%;
            display: flex;
            flex-direction: column;
            min-height: 0;
            overflow: hidden;">
          
          <!-- user actions -->
          @if ( !showFormUser() ) {
            <div
              style="
                display: flex;
                flex-direction: column;
                gap: 10px;">

                @if ( canCreateAdmin() ) {
                  <button class="btn btn-primary"
                    (click)="openCreateAdmin()"
                    [disabled]="showFormUser()">
                    + Nuevo Admin
                  </button>
                }

                @if ( canCreateCashier() ) {                  
                  <button class="btn btn-success"
                    (click)="openCreateCashier()"
                    [disabled]="showFormUser()">
                    + Nuevo Cashier
                  </button>
                }

            </div> <!-- end user-actions -->
          } <!-- end showFormUser -->

          <!-- MODAL DE FORMULARIO ADMIN/CASHIER -->
          @if ( showFormUser() ) {
            <div class="app-modal"
              style="
                flex: 1;
                display: flex;
                flex-direction: column;
                min-height: 0;
                overflow: hidden;">
              
              <div style="
                flex: 1;
                min-height: 0;
                overflow-y: auto;">

                <app-user-form
                  [mode]="formMode()"
                  [user]="selectedUser()"
                  (saved)="handleSaved()"
                  (cancel)="closeForm()">
                </app-user-form>

              </div>
            </div> <!-- end app-modal -->
          } <!-- end showFormUser -->

        </div> <!-- col-md-4 -->

      </div> <!-- end row -->
    } <!-- end @else -->

  `,  
})
export class AdminUsersComponent implements OnInit {

  users = signal< User[] >([]);
  query = signal('');
  loading = signal(true);
  loadError = signal('');

  showFormUser = signal( false );

  formMode = signal<
    'create_admin' |
    'create_cashier' |
    'edit_password'
  >( 'create_admin' );

  selectedUser = signal<User | null>( null );

  page = signal(1);

  limit = signal(10);
  total = signal(0);
  totalPages = signal(0);
  
  sortField = signal<
  'createdAt' |
  'role' |
  'name' |
  'email' |
  null
  >( 'createdAt' );
  sortDirection = signal< 'asc' | 'desc' >( 'desc' );

  toDelete = signal<User | null>( null );
  deleting = signal( false );
  
  private searchTimeout: ReturnType<typeof setTimeout> | null = null;
  
  private auth = inject( AuthService );

  currentUser = this.auth.currentUser;

  constructor(
    private userService: UserService,
    private toastService: ToastService,
    private permissionService: PermissionService
  ) {}

  ngOnInit(): void {
    this.load();
  } /* end ngOnInit */

  load(): void {

    this.loading.set(true);
    this.loadError.set('');

    this.userService
      .getAll(
        this.query() || undefined,
        this.page(),
        this.limit(),
        this.sortField() ?? undefined,
        this.sortDirection()
      )
      .subscribe({
        next: ( res ) => {

          this.users.set( res.data );

          this.total.set( res.total );

          this.totalPages.set( res.totalPages );

          this.loading.set(false);

        },

        error: () => {

          this.loadError.set(
            'No pudimos cargar los usuarios.'
          );

          this.loading.set(false);

        }
      });

  } /* end load */

  onSearch( value: string ): void {

    this.query.set( value );

    this.page.set(1);

    if ( this.searchTimeout ) {
      clearTimeout( this.searchTimeout );
    }

    this.searchTimeout = setTimeout(() => {
      this.load();
    }, 250 );

  } /* end onSearch */

  onPageChange( newPage: number ): void {

    this.page.set( newPage );

    this.load();

  } /* end onPageChange */

  onLimitChange( limit: number ): void {

    this.limit.set( limit );

    this.page.set(1);

    this.load();

  } /* end onLimitChange */

  setSort( field: 'createdAt' | 'role' | 'name' | 'email' ): void {

    if ( this.sortField() === field ) {

      this.sortDirection.set(
        this.sortDirection() === 'asc'
          ? 'desc'
          : 'asc'
      );

    } else {

      this.sortField.set( field );

      this.sortDirection.set( 'asc' );

    }

    this.page.set(1);

    this.load();

  } /* end setSort */

  canEditUser( user: User ): boolean {    

    if (
      this.userService.isProtectedMainAdmin( user )
    ) {
      return this.userService
        .canEditProtectedMainAdmin(
          this.currentUser(),
          user
      );
    }
    return this.permissionService.can(
      'user_edit_any'
    );
  } /* end canEditUser */

  canViewUsers(): boolean {
    return this.permissionService.can('user_view');
  } /* end canViewUsers */

  canCreateAdmin(): boolean {
    return this.permissionService.can('user_create_admin');
  } /* end canCreateAdmin */

  canCreateCashier(): boolean {
    return this.permissionService.can('user_create_cashier');
  } /* end canCreateCashier */

  canToggleUser( user: User ): boolean {

    if ( !user ) {
      return false;
    }

    const currentUser = this.currentUser();

    if (
      this.userService.isProtectedMainAdmin( user )
    ) {
      return false;
    }

    if ( user.role === 'cashier' ) {

      return (
        currentUser?.role === 'main_admin' ||
        currentUser?.role === 'admin'
      );
    }

    return currentUser?.role === 'main_admin';

  } /* end canToggleUser */

  canDeleteUser( user: User ): boolean {

    const currentUser = this.currentUser();

    if ( !currentUser ) {
      return false;
    }

    if ( currentUser.role !== 'main_admin' ) {
      return false;
    }

    if ( currentUser._id === user._id ) {
      return false;
    }
    
    return true;    
  } /* end canDeleteUser */

  openEdit(user: User): void {

    if ( !this.canEditUser( user ) ) {
      if (
        this.userService.isProtectedMainAdmin( user )
      ) {
        this.toastService
          .protectedUserActionBlocked();
      } else {
        this.toastService
          .unauthorizedUserEdit();
      }

      return;
    }

    this.selectedUser.set( user );
    this.formMode.set( 'edit_password' );
    this.showFormUser.set( true );
  } /* end openEdit */

  openCreateAdmin(): void {
    this.selectedUser.set(null);
    this.formMode.set('create_admin');
    this.showFormUser.set(true);
  } /* end openCreateAdmin */

  openCreateCashier(): void {
    this.selectedUser.set(null);
    this.formMode.set('create_cashier');
    this.showFormUser.set(true);
  } /* end openCreateCashier */

  askDelete( user: User ): void {

    if ( !this.canDeleteUser( user ) ) {

      if (
        this.userService.isProtectedMainAdmin( user )
      ) {

        this.toastService
          .protectedUserActionBlocked();
      } else {

        this.toastService
          .unauthorizedUserDelete();
      }

      return;
    }

    const confirmed = window.confirm(
      `¿Eliminar usuario "${ user.name }"?`
    );

    if ( !confirmed ) {
      return;
    }

    this.toDelete.set( user );
    this.confirmDelete();

  } /* end askDelete */

  confirmDelete(): void {

    const user = this.toDelete();
    if ( !user ) {
      return;
    }

    if ( !this.canDeleteUser( user ) ) {
      if (
        this.userService.isProtectedMainAdmin( user )
      ) {

        this.toastService
          .protectedUserActionBlocked();
      } else {

        this.toastService
          .unauthorizedUserDelete();
      }

      this.toDelete.set( null );
      return;
    }

    this.deleting.set( true );
    this.userService
      .delete( user._id )
      .subscribe({

        next: () => {

          this.toastService.userDeleted(
            user.role === 'admin'
              ? 'admin'
              : 'cashier'
          );

          this.deleting.set( false );
          this.toDelete.set( null );
          this.load();
        },

        error: ( err ) => {

          this.toastService.httpError( err );
          this.deleting.set( false );
        }

      });

  } /* end confirmDelete */

  handleSaved(): void {
    this.closeForm();
    this.load();
  } /* end handleSaved */

  toggleStatus( user: User ): void {

    if ( !this.canToggleUser( user ) ) {

      if (
        this.userService.isProtectedMainAdmin( user )
      ) {
        
        this.toastService
          .protectedUserActionBlocked();
      } else {

        this.toastService
          .unauthorizedUserToggle();
      }

      return;
    }
    
    this.userService
      .toggleStatus( user._id )
      .subscribe({
        
      next: ( res ) => {
        
        const updated = this.users().map( u =>
          u._id === user._id
            ? {
                ...u,
                isActive: res.data.isActive
              }
            : u
        );

        if ( res.data.isActive ) {
          this.toastService.userActivated(
            user.role === 'admin'
              ? 'admin'
              : 'cashier'
          );

        } else {
          this.toastService.userDeactivated(
            user.role === 'admin'
              ? 'admin'
              : 'cashier'
          );

        }
        this.users.set( updated );
      },

      error: ( err ) => {

        this.toastService.httpError( err );
      }
      
    });

  } /* end toggleStatus */

  closeForm(): void {
    this.showFormUser.set(false);    
    this.selectedUser.set(null);
  } /* end closeForm */

} /* end AdminUsersComponent */