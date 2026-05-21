/* admin-customers.component.ts */
import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Customer } from '../../models/customer.model';
import { CustomersService } from '../../services/customers.service';
import { CustomerFormComponent } from '../../customers/customer-form/customer-form.component';
import { PaginationComponent } from '../../shared/utils/pagination/pagination.component';
import { ToastService } from '../../shared/services/toast.service';
import { PermissionService } from '../../shared/services/permission.service';

@Component({
  selector: 'app-admin-customers',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CustomerFormComponent,
    PaginationComponent
  ],
  template: `
  
    <div class="stack">      

      <div class="row-between">
        <div style="display: flex; justify-content: left; align-items: center; gap: 15px">
          <h1>Administrar Clientes</h1>
          <p class="muted" style="margin: 0;">
            Consulta clientes registrados y agrega nuevos.
          </p>
        </div>        
      </div>      
      
      <!-- BUSQUEDA DE CLIENTES -->
      <div class="admin-toolbar" style="padding: 4px 12px; min-height: 55px; display: flex;
        justify-content: space-around; align-items: center;">
        
        <div class="col-md-5" style="display: flex; justify-content: start;
          align-items: center; gap: 10px;">

          <input class="input" style="width: 65%;" type="text"
            placeholder="Buscar por nombre, email o teléfono..."
            [ngModel]="query()"
            (ngModelChange)="onSearch($event)" />

          <span class="muted" style="font-size: 13px">
            {{ customers().length }} de {{ total() }} cliente(s)
          </span>

        </div> <!-- end col-md-5 -->

        <div class="col-md-7">

          <!-- PAGINATION -->
          <app-pagination [page]="page()" [totalPages]="totalPages()"
            [limit]="limit()" (pageChange)="onPageChange($event)"
            (limitChange)="onLimitChange($event)"></app-pagination>

        </div> <!-- end col-md-7 -->
      </div> <!-- end admin-toolbar -->
    </div> <!-- end stack -->
    
    <!-- CARGA DE DATOS -->
    @if ( loading() ) {
      <div class="empty-state">        
        <p>Cargando...</p>
      </div>
      
    } @else if ( loadError() ) {
      <div class="alert alert-error">
        {{ loadError() }}
      </div>
    
    } @else if ( customers().length === 0 ) {
      <div class="empty-state">
        <div class="empty-state__icon">👥</div>
        <h3>Sin clientes</h3>
        <p>Registra el primer cliente para empezar a aplicar descuentos.</p>

      </div>
        
    } @else {
      <div class="row" style="margin-top: 10px;">
        <!-- IZQUIERDA - TABLA DE CLIENTES -->
        <div class="col-md-8">
          <!-- TABLE CONTAINER -->
          <div style="
            max-height: calc(100vh - 220px);
            overflow-y: auto;
            overflow-x: hidden;
            position: relative;">

            <!-- TABLE -->
            <table
              class="table"
              style="
                table-layout:fixed;
                width: 100%">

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

                  <th (click)="setSort( 'name' )"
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
                  
                  <th (click)="setSort( 'phoneOrEmail' )"
                    class="text-center"
                    style="
                      width: 20%; position: sticky; top: 0; background: var(--bg-muted);
                      z-index: 1; cursor: pointer; user-select: none;
                      font-size: 12px; padding: 8px 6px;">
                    Contacto
                    @if ( sortField() === 'phoneOrEmail' ) {
                      {{ sortDirection() === 'asc' ? '↑' : '↓' }}
                    }
                  </th>
                  
                  <th (click)="setSort( 'purchasesCount' )"
                    class="text-center"
                    style="
                      width: 14%; position: sticky; top: 0; background: var(--bg-muted);
                      z-index: 1; cursor: pointer; user-select: none;
                      font-size: 12px; padding: 8px 6px;">
                    Compras
                    @if ( sortField() === 'purchasesCount' ) {
                      {{ sortDirection() === 'asc' ? '↑' : '↓' }}
                    }
                  </th>
                  
                  <th (click)="setSort( 'discount' )"
                    class="text-center"
                    style="
                      width: 16%; position: sticky; top: 0; background: var(--bg-muted);
                      z-index: 1; cursor: pointer; user-select: none;
                      font-size: 12px; padding: 8px 6px;">
                    Descuento
                    @if ( sortField() === 'discount' ) {
                      {{ sortDirection() === 'asc' ? '↑' : '↓' }}
                    }
                  </th>

                  <th class="text-center"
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
                @for ( c of customers(); track c.id ) {
                  <tr>
                    
                    <td
                      class="muted"
                      style="padding: 6px;">
                      {{ c.createdAt | date: 'yyyy/MM/dd HH:mm:ss' }}
                    </td>

                    <td style="padding: 6px;">
                      <strong>{{ c.name }}</strong>
                    </td>
                    
                    <td
                      class="muted"
                      style="padding: 6px;">
                      {{ c.phoneOrEmail }}
                    </td>
                    
                    <td
                      class="text-center"
                      style="padding: 6px;">
                      {{ c.purchasesCount }}
                    </td>
                    
                    <td
                      class="text-center"
                      style="padding: 6px;">

                      @if ( c.isGeneral ) {
                        <span class="muted">—</span>
                      } @else if ( getDiscount( c.purchasesCount ) > 0 ) {
                        <span>
                          {{ getDiscount( c.purchasesCount ) }}%
                        </span>
                      } @else {
                        <span class="muted">—</span>
                      }

                    </td>

                    <td
                      class="text-center"
                      style="padding: 6px; text-align: center;">
                      
                      <!-- ACTIONS -->
                      <div
                        style="
                          display: flex;
                          gap: 6px;
                          justify-content: center;
                          align-items: center;">

                        @if ( canUpdateCustomer( c ) ) {
                          <button
                            class="btn btn-sm btn-primary"
                            title="Editar"
                            (click)="openEdit(c)"
                            [disabled]="showForm()">
                            📝
                          </button>
                        }

                        @if ( canDeleteCustomer( c ) ) {
                          <button
                            class="btn btn-danger btn-sm"
                            title="Eliminar"
                            (click)="askDelete(c)"
                            [disabled]="showForm()">
                            🗑️
                          </button>
                        }

                      </div> <!-- END ACTIONS -->
                    </td>

                  </tr>
                }
              </tbody> <!-- end tbody -->

            </table> <!-- END TABLE -->            
          </div> <!-- END TABLE CONTAINER -->          
        </div> <!-- end col-md-8 -->
        
        <!-- DERECHA - MODAL DE AGREGAR CLIENTE -->
        <div class="col-md-4"
          style="
            max-height: calc(100vh - 170px);
            overflow: hidden;
            display: flex;
            flex-direction: column;">

          @if ( !showForm() && canCreateCustomer()) {
            <button class="btn btn-primary"
            (click)="selectedCustomer.set(null); showForm.set(true)">
              + Nuevo Cliente
            </button>
          } <!-- end !showForm -->

          <!-- MODAL DE FORMULARIO -->
          @if ( showForm() ) {
            <div class="app-modal"
              style="
                flex: 1;
                display: flex;
                flex-direction: column;
                min-height: 0;">
              
              <div style="
                flex: 1;
                min-height: 0;
                overflow-y: auto;">

                <!-- APP CUSTOMER -->
                <app-customer-form
                  [showCancel]="true"
                  [customer]="selectedCustomer()"
                  (created)="handleSaved($event)"
                  (cancel)="closeForm()">
                </app-customer-form>

              </div>
            </div> <!-- end app-modal -->
          } <!-- end showForm -->

        </div> <!-- end col-md-4 -->
      </div> <!-- end row -->
    } <!-- end @else -->

  `,
})
export class AdminCustomersComponent implements OnInit {  

  customers = signal< Customer[] >([]);
  query = signal( '' );
  loading = signal( true );
  loadError = signal( '' );

  showForm = signal( false );
  selectedCustomer = signal< Customer | null >(null);

  page = signal(1);

  limit = signal(10);  
  total = signal(0);
  totalPages = signal(0);

  sortField = signal<
    'createdAt' |
    'name' |
    'phoneOrEmail' |
    'purchasesCount' |
    'discount' | null >( null );
  sortDirection = signal< 'asc' | 'desc' >( 'asc' );  
  
  toDelete = signal< Customer | null >( null );
  deleting = signal( false );

  private searchTimeOut: ReturnType< typeof setTimeout > | null = null;

  constructor(
    private customersService: CustomersService,
    private toastService: ToastService,
    private permissionService: PermissionService
  ) {}

  ngOnInit() {
    this.load();    
    
  } /* end ngOnInit */

  onSearch( value: string ) {
    this.query.set( value );

    this.page.set(1);

    if ( this.searchTimeOut ) clearTimeout( this.searchTimeOut );
    this.searchTimeOut = setTimeout( () => this.load(), 250 );
  } /* end onSearch */

  onPageChange( newPage: number ) {
    this.page.set( newPage );
    this.load();
  } /* end onPageChange */

  onLimitChange( limit: number ){
    this.limit.set( limit );
    this.page.set(1);
    this.load();
  } /* end onLimitChange */

  load() {
    this.loading.set( true );
    this.loadError.set( "" );

    this.customersService
      .getAll(
        this.query() || undefined,
        this.page(),
        this.limit(),

        this.sortField(),

        this.sortDirection()

      )
      .subscribe({
        next: ( res ) => {
          this.customers.set( res.data );
          this.total.set(res.total);
          this.totalPages.set(res.totalPages);
          this.loading.set( false );
        },
      
      error: ( err: unknown ) => {
        this.loadError.set( 'No pudimos cargar los clientes.' );
        this.loading.set( false );
        this.toastService.httpError( err );
      },
    });
  } /* end load */

  onCreated( _: Customer ) {
    this.showForm.set( false );
    this.load();
    this.toastService.customerCreated();
  } /* end onCreated */

  setSort( field:
    'createdAt' |
    'name' |
    'phoneOrEmail' |
    'purchasesCount' |
    'discount' ) {
    if (this.sortField() === field) {
      this.sortDirection.set(this.sortDirection() === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortField.set(field);
      this.sortDirection.set('asc');
    }
    this.page.set(1);
    this.load();
  } /* end setSort */

  canCreateCustomer(): boolean {
    return this.permissionService.can( 'customer_create' );
  } /* end canCreateCustomer */

  canUpdateCustomer( c: Customer ): boolean {

    if (
      this.customersService
        .isProtectedGeneralCustomer( c )
    ) {
      return false
    }

    return this.permissionService
      .can( 'customer_update' );

  } /* end canUpdateCustomer */

  canDeleteCustomer( c: Customer ): boolean {

    if (
      this.customersService
        .isProtectedGeneralCustomer( c )
    ) {
      return false;
    }

    return this.permissionService
      .can( 'customer_delete' );
  } /* end canDeleteCustomer */

  isProtectedGeneralCustomer( c: Customer ): boolean {
    return c.isGeneral === true;
  } /* end isProtectedGeneralCustomer */

  openEdit( c: Customer ) {

    if (
      this.customersService
        .isProtectedGeneralCustomer( c )
    ) {

      this.toastService
        .protectedGeneralCustomerActionBlocked();

      return;
    }

    this.selectedCustomer.set(c);
    this.showForm.set( true );

  } /* end openEdit */

  askDelete( c: Customer ) {

    if (
      this.customersService
        .isProtectedGeneralCustomer( c )
    ) {

      this.toastService
        .protectedGeneralCustomerActionBlocked();

      return;
    }

    const confirmDelete = window.confirm(
      `¿Deseas eliminar el cliente "${ c.name }"?`
    );

    if ( !confirmDelete ) return;

    this.toDelete.set(c);
    this.confirmDelete();

  } /* end askDelete */

  confirmDelete() {

    const c = this.toDelete();

    if ( !c ) return;

    if (
      this.customersService
        .isProtectedGeneralCustomer( c )
    ) {

      this.toastService
        .protectedGeneralCustomerActionBlocked();

      this.toDelete.set( null );

      return;
    }

    this.deleting.set(true);

    this.customersService.delete( c.id ).subscribe({
      next: () => {

        this.deleting.set(false);
        this.toDelete.set(null);

        this.load();

        this.toastService.customerDeleted();

      },

      error: ( err: unknown ) => {
        
        this.deleting.set(false);
        this.toDelete.set(null);
          
        const status = ( err as { status?: number } ).status;
          
        if ( status === 403 ) { /* <-- ajuste pc#0001 */
          this.toastService
            .protectedGeneralCustomerActionBlocked();
          return; /* <-- ajuste pc#0001 */
        } /* <-- ajuste pc#0001 */
          
        this.loadError.set(
          'No pudimos eliminar el cliente.'
        );
        
        this.toastService.httpError( err );
      }
    });
  } /* end confirmDelete */

  handleSaved( _: Customer ) {

    const isEdit = this.selectedCustomer() !== null;

    this.closeForm();

    this.load();

    if ( isEdit ) {
      this.toastService.customerUpdated();
    } else {
      this.toastService.customerCreated();
    }

  } /* end handleSaved */

  closeForm() {
    this.showForm.set(false);
    this.selectedCustomer.set(null);
  } /* end closeForm */

  getDiscount( count: number ): number {
    
    return this.customersService.getDiscount( count );
  } /* end getDiscount */

} /* end AdminCustomersComponent */