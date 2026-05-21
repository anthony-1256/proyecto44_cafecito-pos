/* pos-catalog.component.ts */
import { Component, OnInit, Input, Output, EventEmitter, signal, viewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { Product } from '../../models/product.model';
import { ProductsService } from '../../services/products.service';
import { PaginationComponent } from '../../shared/utils/pagination/pagination.component';
import { ToastService } from '../../shared/services/toast.service';

export interface CatalogStats {
  query: string;
  total: number;
  grandTotal: number;
  page: number;
  totalPages: number;
  limit: number;
}

@Component({
  selector: 'app-pos-catalog',
  standalone: true,
  imports: [ CommonModule, FormsModule ],
  template: `

<!-- SORT + CATÁLOGO --> <!-- <-- ajuste pc#0021 → toolbar vive en sale-page -->
    <div style="
      display: flex;
      flex-direction: column;
      height: calc(100vh - 220px);">

      <!-- SORT SELECT -->
      <div style="
        display: flex;
        justify-content: left;
        align-items: center;
        gap: 10px;
        flex-shrink: 0;">

        <p style="margin: 0;">Ordenar productos por...</p>

        <select
          class="input"
          style="width: 120px;"          
          [ngModel]="sortField()"
          (ngModelChange)="setSort($event)">

          <option value="" disabled>Ordenar por...</option>
          <option (click)="setSort( 'createdAt' )" value="createdAt">
            Fecha @if( sortField() === 'createdAt' ) {
              {{ sortDirection() === 'asc' ? '↑' : '↓' }}}
          </option>
          <option (click)="setSort( 'name' )" value="name">
            Nombre @if( sortField() === 'name' ) {
              {{ sortDirection() === 'asc' ? '↑' : '↓' }}}
          </option>
          <option (click)="setSort( 'price' )" value="price">
            Precio @if( sortField() === 'price' ) {
              {{ sortDirection() === 'asc' ? '↑' : '↓' }}}
          </option>
          <option (click)="setSort( 'stock' )" value="stock">
            Stock @if( sortField() === 'stock' ) {
              {{ sortDirection() === 'asc' ? '↑' : '↓' }}}
          </option>
        </select>

      </div> <!-- end SORT SELECT -->

      <!-- CATÁLOGO -->
      <div class="stack"
        style="
          margin-top: 15px;
          flex: 1;
          overflow-y: auto;
          position: relative;">

        <div style="display: flex; flex-wrap: wrap; gap: 12px;">

          @if (loadingProducts()) {
            <div class="empty-state"><p>Cargando productos…</p></div>

          } @else if (productsError()) {
            <div class="alert alert-error">{{ productsError() }}</div>

          } @else if (products().length === 0) {
            <div class="empty-state">
              <div class="empty-state__icon">📦</div>

              @if (query()) {
                <h3>Sin resultados</h3>
                <p>No encontramos productos con "{{ query() }}".</p>
              } @else {
                <h3>Aún no hay productos</h3>
                <p>Pídele al administrador que cargue el inventario.</p>
              }
            </div>

          } @else {
            <!-- CARDS -->
            <div style="display: flex; flex-wrap: wrap; gap: 12px;">
              @for (p of products(); track p.id) {

                <div class="product-card"
                  style="
                    display: flex;
                    flex-direction: column;
                    justify-content: space-between;
                    min-height: 125px;
                    padding: 8px;
                    
                    border-radius: 8px;
                    flex: 0 0 calc(20% - 12px);
                    box-sizing: border-box;">

                  <div>
                    <div class="product-card__name" style="font-weight: 600;">
                      {{ p.name }}
                    </div>

                    <div class="product-card__price">
                      \${{ p.price.toFixed(2) }}
                    </div>

                    <div
                      class="product-card__stock"
                      [class.product-card__stock--out]="p.stock === 0">
                      @if (p.stock === 0) { Sin stock }
                      @else { {{ p.stock }} disponibles }
                    </div>
                  </div>

                  <button
                    class="btn btn-primary btn-sm"
                    style="padding: 4px 8px; font-size: 12px;"
                    [disabled]="p.stock === 0 || inCartQty(p.id) >= p.stock"
                    (click)="onAddProduct(p)">
                    @if (inCartQty(p.id) > 0) {
                      + Agregar otro ({{ inCartQty(p.id) }})
                    } @else {
                      Agregar
                    }
                  </button>

                </div>
              }
            </div>
          }

        </div> <!-- end divStyle -->
      </div> <!-- end CATÁLOGO -->

    </div> <!-- end SORT + CATÁLOGO -->

  `,
})
export class PosCatalogComponent implements OnInit {

  @Input() cartQtyMap: Map<string, number> = new Map();
  @Output() productAdd = new EventEmitter<Product>();
  @Output() statsChange = new EventEmitter<CatalogStats>();

  page = signal(1);
  limit = signal(10);
  total = signal(0);
  totalPages = signal(0);

  sortField = signal<'createdAt' | 'name' | 'price' | 'stock' | null>(null);
  sortDirection = signal<'asc' | 'desc'>('asc');

  products = signal<Product[]>([]);
  query = signal('');
  loadingProducts = signal(true);
  productsError = signal('');

  private productSearchTimeout: ReturnType<typeof setTimeout> | null = null;

  constructor(
    private productsService: ProductsService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadProducts();
  } /* end ngOnInit */

  onSearch( value: string ): void {
    this.query.set( value );
    this.page.set(1);
    if ( this.productSearchTimeout ) clearTimeout( this.productSearchTimeout );
    this.productSearchTimeout = setTimeout(() => this.loadProducts(), 250);
  } /* end onSearch */

  onPageChange( newPage: number ): void {
    this.page.set( newPage );
    this.loadProducts();
  } /* end onPageChange */

  onLimitChange( limit: number ): void {
    this.limit.set( limit );
    this.page.set(1);
    this.loadProducts();
  } /* end onLimitChange */

  setSort( field: 'createdAt' | 'name' | 'price' | 'stock' ): void {
    if ( this.sortField() === field ) {
      this.sortDirection.set( this.sortDirection() === 'asc' ? 'desc' : 'asc' );
    } else {
      this.sortField.set( field );
      this.sortDirection.set( 'asc' );
    }
    this.page.set(1);
    this.loadProducts();
  } /* end setSort */

  loadProducts(): void {
    this.loadingProducts.set(true);
    this.productsError.set('');

    this.productsService
      .getAll(
        this.query() || undefined,
        this.page(),
        this.limit(),
        this.sortField() ?? undefined,
        this.sortDirection(),
        true
      )
      .subscribe({
        next: (res) => {
          this.products.set(res.data);
          this.total.set(res.total);
          this.totalPages.set(res.totalPages);
          this.loadingProducts.set(false);
          this.statsChange.emit({
            query: this.query(),
            total: res.data.length,
            grandTotal: res.total,
            page: this.page(),
            totalPages: res.totalPages,
            limit: this.limit(),
          });
        },
        error: () => {
          this.productsError.set('No pudimos cargar los productos.');
          this.loadingProducts.set(false);
        },
      });
  } /* end loadProducts */

  inCartQty( productId: string ): number {
    return this.cartQtyMap.get( productId ) ?? 0;
  } /* end inCartQty */

  onAddProduct( p: Product ): void {
    this.productAdd.emit( p );
    this.toastService.productAddedToCart( p.name );
  } /* end onAddProduct */

} /* end PosCatalogComponent */
