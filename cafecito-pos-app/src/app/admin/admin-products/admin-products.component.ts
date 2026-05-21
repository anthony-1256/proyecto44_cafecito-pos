/* admin-products.component.ts */
import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';

import { Product } from '../../models/product.model';
import { ProductsService } from '../../services/products.service';
import { PaginationComponent } from "../../shared/utils/pagination/pagination.component";
import { ToastService } from '../../shared/services/toast.service';
import { PermissionService } from '../../shared/services/permission.service';
import { ProductFormComponent } from "../../products/product-form/product-form.component";

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [
    CommonModule,
    PaginationComponent,
    ProductFormComponent
  ],
  template: `

    <div class="stack">
      <div class="row-between">
        <div style="display: flex; justify-content: left; align-items: center; gap: 15px">
          <h1>Administrar productos</h1>
          <p class="muted" style="margin: 0;">
            Crea, edita o elimina productos del inventario.
          </p>
        </div>
      </div>
      
      <!-- BUSQUEDA DE PRODUCTOS -->      
      <div class="admin-toolbar" style="padding: 4px 12px; min-height: 55px; display: flex;
        justify-content: space-around; align-items: center;">
        
        <div class="col-md-5" style="display: flex; justify-content: start;
          align-items: center; gap: 10px;">

          <input class="input" style="width: 65%;" type="text"
            placeholder="Buscar producto por nombre..."            
            [value]="query()"
            (input)="onSearch($any($event.target).value)" />

          <span class="muted" style="font-size: 13px">
            {{ products().length }} de {{ total() }} producto(s) 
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

    } @else if( products().length === 0 ) {
      <div class="empty-state">
        <div class="empty-state__icon">📦</div>
        <h3>Sin productos</h3>
        <p>Crea el primer producto para comenzar.</p>
      </div>

    } @else {
        <div class="row" style="margin-top: 10px;">
          <!-- IZQUIERDA - TABLA DE CLIENTES -->
          <div class="col-md-8">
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
                        width: 22%; position: sticky; top: 0; background: var(--bg-muted);
                        z-index: 1; cursor: pointer; user-select: none;
                        font-size: 12px; padding: 8px 6px;">
                      Registrado
                      @if ( sortField() === 'createdAt' ) {
                        {{ sortDirection() === 'asc' ? '↑' : '↓' }}
                      }
                    </th>

                    <th
                      (click)="setSort( 'name' )"
                      class="text-center"
                      style="
                        width: 26%; position: sticky; top: 0; background: var(--bg-muted);;
                        z-index: 1; cursor: pointer; user-select: none;
                        font-size: 12px; padding: 8px 6px;">
                      Producto
                      @if ( sortField() === 'name' ) {
                        {{ sortDirection() === 'asc' ? '↑' : '↓' }}
                      }
                    </th>

                    <th (click)="setSort( 'price' )"
                      class="text-center"
                      style="
                        width: 14%; position: sticky; top: 0; background: var(--bg-muted);;
                        z-index: 1; cursor: pointer; user-select: none;
                        font-size: 12px; padding: 8px 6px;">
                      Precio
                      @if ( sortField() === 'price' ) {
                        {{ sortDirection() === 'asc' ? '↑' : '↓' }}
                      }
                    </th>

                    <th
                      (click)="setSort( 'stock' )"
                      class="text-center"
                      style="
                        width: 14%; position: sticky; top: 0; background: var(--bg-muted);;
                        z-index: 1; cursor: pointer; user-select: none;
                        font-size: 12px; padding: 8px 6px;">
                      Stock
                      @if ( sortField() === 'stock' ) {
                        {{ sortDirection() === 'asc' ? '↑' : '↓' }}
                      }
                    </th>

                    <th class="text-center"
                      style="
                        width: 24%; position: sticky; top: 0; background: var(--bg-muted);;                        
                        z-index: 1; user-select: none;
                        font-size: 12px; padding: 8px 6px;">
                      Acciones
                    </th>

                  </tr>
                </thead>

                <tbody
                  style="
                    font-size: 12px;
                    line-height: 1.2;">
                  @for ( p of products(); track p.id ) {
                    <tr>
                      <td class="muted"
                        style="padding: 6px">
                        {{ p.createdAt | date: 'yyyy/MM/dd HH:mm:ss' }}
                      </td>
                      
                      <td style="padding: 6px">
                        <strong>{{ p.name }}</strong>
                      </td>
                      
                      <td class="muted text-center" style="padding: 6px">
                        \${{ p.price.toFixed(2) }}
                      </td>
                      
                      <td class="text-center"
                        style="padding: 6px">
                        @if ( p.stock === 0 ) {
                          <span class="badge" style="background: rgba( 180, 81, 50, 0.1); color:var(--danger)">
                            Sin stock
                          </span>
                        } @else {
                          {{ p.stock }}
                        }
                      </td>
                      
                      <td class="text-center"
                        style="padding: 6px">                        
                        <div
                          style="
                            display: flex;
                            gap: 6px;
                            justify-content: center;
                            align-items: center;">

                            @if ( canEditProduct() ) {
                              <button
                                class="btn btn-primary btn-sm"
                                title="Editar"
                                (click)="openEdit(p)"
                                [disabled]="showForm()">
                                📝
                              </button>
                            }

                            @if ( canToggleProduct() ) {                              
                              <button
                                class="btn btn-sm"
                                [class.btn-warning]="p.isActive"
                                [class.btn-success]="!p.isActive"
                                [title]="p.isActive ? 'Desactivar' : 'Activar'"
                                (click)="toggleActive(p)"
                                [disabled]="showForm()">
                                {{ p.isActive ? '🔒' : '✅' }}
                              </button>
                            }

                            @if ( canDeleteProduct() ) {                              
                              <button
                                class="btn btn-danger btn-sm"
                                title="Eliminar"
                                (click)="askDelete(p)"
                                [disabled]="showForm()">
                                🗑️
                              </button>
                            }

                        </div>
                      </td>                  
                    </tr>
                  } <!-- end @for -->
              </tbody> <!-- end tbody -->
            </table> <!-- end TABLA -->
          </div> <!-- end divContainerTable -->
          
        </div> <!-- end col-md-8 -->

        <!-- DERECHA - PANEL DE AGREGAR PRODUCTO -->
        <div class="col-md-4"
          style="
            max-height: calc(100vh - 170px);
            overflow: hidden;
            display: flex;
            flex-direction: column;">

          @if ( !showForm() && canCreateProduct() ) {
            <button class="btn btn-primary"
              (click)="selectedProduct.set(null); showForm.set(true)">
              + Nuevo Producto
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
                
                <!-- APP PRODUCT -->
                <app-product-form
                  [showCancel]="true"
                  [product]="selectedProduct()"
                  (created)="handleSaved($event)"
                  (cancel)="closeForm()">
                </app-product-form>

              </div>
            </div> <!-- end app-modal -->
          } <!-- end showForm -->

        </div> <!-- end col-md-4 -->
      </div> <!-- end row -->
    } <!-- end @else -->

  `,  
})
export class AdminProductsComponent implements OnInit {  

  products = signal < Product[] >([]);
  query = signal( '' );
  loading = signal( true );
  loadError = signal( '' );

  showForm = signal( false );
  selectedProduct = signal< Product | null >( null);
  
  page = signal(1);

  limit = signal(10);
  total = signal(0);
  totalPages = signal(0);  

  toDelete = signal< Product | null >( null );
  deleting = signal( false );

  sortField = signal<
    'createdAt' |
    'name' |
    'price' |
    'stock' | null >( null );  
  sortDirection = signal< 'asc' | 'desc' >( 'asc' );

  private searchTimeOut: ReturnType < typeof setTimeout > | null = null;

  constructor(
    private productsService: ProductsService,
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
    this.searchTimeOut = setTimeout(() => this.load(), 250 );
  } /* end onSearch */

  onPageChange( newPage: number ) {
    this.page.set( newPage );
    this.load();
  } /*  end onPageChange */

  onLimitChange( limit: number ) {
    this.limit.set( limit );
    this.page.set( 1 );
    this.load();
  } /* end onLimitChange */

  load() {
    this.loading.set( true );
    this.loadError.set( '' );

    this.productsService
      .getAll(
        this.query() || undefined,
        this.page(),
        this.limit(),
        this.sortField() ?? undefined,
        this.sortDirection()
      )
      .subscribe({
        next: ( res ) => {        

          this.products.set ( res.data );
          this.total.set(res.total);
          this.totalPages.set(res.totalPages);
          this.loading.set( false );
        },

        error: ( err: unknown ) => {
          this.loadError.set( 'No pudimos cargar los productos.' );
          this.loading.set( false );
          this.toastService.httpError( err );
        },
      });
  } /* end load */

  canCreateProduct(): boolean {
    return this.permissionService.can('product_create');
  } /* end onCreateProduct */

  canEditProduct(): boolean {
    return this.permissionService.can('product_edit');
  } /* end canEditProduct */

  canToggleProduct(): boolean {
    return this.permissionService.can('product_toggle');
  } /* end canToggleProduct */

  canDeleteProduct(): boolean {
    return this.permissionService.can('product_delete');
  } /* canDeleteProduct */

  openEdit( p: Product ) {
    
    this.selectedProduct.set(p);
    this.showForm.set( true );
  } /* end openEdit */

  askDelete( p: Product ) {
    const confirmDelete = window.confirm(
      `¿Deseas eliminar el producto "${ p.name }"?`
    );

    if ( !confirmDelete ) return;

    this.toDelete.set(p);
    this.confirmDelete();
    
  } /* end askDelete */

  confirmDelete() {    

    const p = this.toDelete();
    if (!p) return;
    this.deleting.set(true);
    this.productsService.delete( p.id ).subscribe({
      next: () => {      

        this.deleting.set(false);
        this.toDelete.set(null);

        this.load();
        
        this.toastService.productDeleted();

      },
      error: ( err: unknown ) => {
        this.deleting.set(false);
        this.toDelete.set(null);
        this.loadError.set('No pudimos eliminar el producto.');
        this.toastService.httpError( err );
      },
    });
  } /* end confirmDelete */

  setSort( field: 'createdAt' | 'name' | 'price' | 'stock' ) {    

    if ( this.sortField() === field ) {
      this.sortDirection.set(
        this.sortDirection() === 'asc' ? 'desc' : 'asc'
      );
    } else {
      this.sortField.set( field );
      this.sortDirection.set( 'asc' );
    }

    this.page.set(1);
    this.load();
  } /* end setSort */

  handleSaved( _: Product ) {
    const isEdit = this.selectedProduct() !== null;

    this.closeForm();
    this.load();

    if ( isEdit ) {
      this.toastService.productUpdated();
    } else {
      this.toastService.productCreated();
    }    
  } /* end handleSaved */

  closeForm() {
    this.showForm.set(false);
    this.selectedProduct.set(null);
  } /* end closeForm */
  
  toggleActive( p: Product) {
    this.productsService.toggleActive( p.id ).subscribe({
      next: () => {
        this.load();
        if ( p.isActive ) {
          this.toastService.toggleDeactivatedProduct();
        } else {
          this.toastService.toggleActivatedProduct();
        }
      },
      error: ( err: unknown ) => {
        this.toastService.httpError( err );
      }
    });
  } /* end toggleActive */

} /* end AdminProductsComponent */