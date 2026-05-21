/* sale-page.component.ts */
import { Component, OnInit, computed, signal, ViewChild, viewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

import { CartService } from '../../services/cart.service';
import { CustomersService } from '../../services/customers.service';
import { Customer } from '../../models/customer.model';
import { Product } from '../../models/product.model';
import { environment } from '../../../environment/environment';
import { ToastService } from '../../shared/services/toast.service';
import { PaginationComponent } from '../../shared/utils/pagination/pagination.component';

import { PosCatalogComponent, CatalogStats } from '../pos-catalog/pos-catalog.component';
import { PosCartComponent } from '../pos-cart/pos-cart.component';
import { PosCheckoutPanelComponent, CheckoutConfirmedEvent } from '../pos-checkout-panel/pos-checkout-panel.component';
import { PosTicketComponent, Ticket } from '../pos-ticket/pos-ticket.component';

@Component({
  selector: 'app-sale-page',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    PaginationComponent,
    PosCatalogComponent,
    PosCartComponent,
    PosCheckoutPanelComponent,
    PosTicketComponent,
  ],
  template: `

    <div class="stack">
      <div class="row-between">
        <div style="display: flex; justify-content: left; align-items: center; gap: 15px">
          <h1>Venta</h1>
          <p class="muted" style="margin: 0;">
            Busca productos, agrégalos al carrito y cobra.
          </p>
        </div>
      </div>

      <!-- BUSQUEDA DE PRODUCTOS -->
      <div class="admin-toolbar" style="padding: 4px 12px; min-height: 55px; display: flex;
        justify-content: space-around; align-items: center;">
        
        <div class="col-md-5" style="display: flex; justify-content: start;
          align-items: center; gap: 10px;">

          <input class="input" style="width: 65%" type="text"
            placeholder="Buscar producto por nombre..."
            [ngModel]="catalogQuery"
            (input)="onCatalogSearch($any($event.target).value)" />

          <span class="muted" style="font-size: 13px;">
            {{ catalogTotal }} de {{ catalogGrandTotal }} producto(s)
          </span>

        </div> <!-- end col-md-5 -->

        <div class="col-md-7">

          <!-- PAGINATION -->
          <app-pagination
            [page]="catalogPage"
            [totalPages]="catalogTotalPages"
            [limit]="catalogLimit"
            (pageChange)="onCatalogPageChange($event)"
            (limitChange)="onCatalogLimitChange($event)"
          ></app-pagination>

        </div> <!-- end col-md-7 -->

      </div> <!-- end admin-toolbar -->

    </div> <!-- end stack -->

    <!-- AJUSTE LAY-OUT + CARGA DE DATOS -->
    <div class="row" style="margin-top: 10px;">

      <!-- IZQUIERDA - SORT + CATÁLOGO-->
      <div class="col-md-7"
        style="
          display: flex;
          flex-direction: column;
          max-height: 75vh;">

        <!-- CATÁLOGO → pos-catalog --> <!-- <-- ajuste pc#0021 -->
        <app-pos-catalog
          #catalog
          [cartQtyMap]="cartQtyMap()"
          (productAdd)="onProductAdd($event)"
          (statsChange)="onCatalogStatsChange($event)">
        </app-pos-catalog>

      </div> <!-- end col-md-7 -->

      <!-- DERECHA - CARRITO / TICKET -->
      <aside class="col-md-5 pos-cart"
        style="
          display: flex;
          flex-direction: column;
          height: calc(100vh - 180px);
          overflow: hidden;">

        <!-- TICKET ACTIVO → pos-ticket --> <!-- <-- ajuste pc#0021 -->
        @if (ticket(); as t) {
          <app-pos-ticket
            [ticket]="t"
            (closed)="newSale()">
          </app-pos-ticket>

        <!-- CARRITO NORMAL → pos-cart + pos-checkout-panel --> <!-- <-- ajuste pc#0021 -->
        } @else {

          <!-- ZONA CARRO (SCROLLABLE) -->
          <div style="
            flex: 1;
            min-height: 0;
            display: flex;
            flex-direction: column;
            overflow: hidden;">
            <app-pos-cart style="flex: 1; min-height: 0; overflow: hidden;"></app-pos-cart>
          </div>
          <!-- FOOTER CHECKOUT (FIJO DENTRO DEL PANEL) -->
          <div style="
            flex-shrink: 0;
            border-top: 1px solid var(--border);
            background: var(--bg-surface);
            padding-top: 8px;
            border-radius: 10px;">
            <app-pos-checkout-panel
              [loading]="loading()"
              [saleError]="saleError()"
              [estimatedDiscountPercent]="estimatedDiscountPercent()"
              [estimatedDiscountAmount]="estimatedDiscountAmount()"
              [estimatedTotal]="estimatedTotal()"
              [customer]="selectedCustomer()"
              (customerSelected)="onCustomerSelected($event)"
              (saleConfirmed)="onSaleConfirmed($event)"
              (cartCleared)="onCartCleared()"
              (saleCanceled)="onSaleCanceled()">
            </app-pos-checkout-panel>
          </div>
        } <!-- fin @else carrito normal -->

      </aside> <!-- <-- fin ajuste pc#0015 -->

    </div> <!-- end row -->

  `,
})
export class SalePageComponent implements OnInit {

    // Estado toolbar — refleja stats del pos-catalog
  catalogQuery: string = '';
  catalogTotal: number = 0;
  catalogGrandTotal: number = 0;
  catalogPage: number = 1;
  catalogTotalPages: number = 0;
  catalogLimit: number = 10;

  // Venta
  loading = signal( false );
  saleError = signal( '' );
  ticket = signal<Ticket | null>( null );

  // Cliente — vive aquí para calcular descuentos
  selectedCustomer = signal<Customer | null>( null );

  // Computed descuentos
  estimatedDiscountPercent = computed(() => {
    const c = this.selectedCustomer();
    if ( !c ) return 0;
    if ( c.isGeneral ) return 0;
    return this.customersService.getDiscount( c.purchasesCount );
  });

  estimatedDiscountAmount = computed(() =>
    +( this.cart.subtotal() * ( this.estimatedDiscountPercent() / 100 )).toFixed(2)
  );

  estimatedTotal = computed(() =>
    +( this.cart.subtotal() - this.estimatedDiscountAmount()).toFixed(2)
  );

  // Map de cantidades en carrito para pos-catalog
  cartQtyMap = computed(() => {
    const map = new Map<string, number>();
    this.cart.cartItems().forEach( i => map.set( i.product.id, i.quantity ));
    return map;
  });

  constructor(
    private customersService: CustomersService,
    public cart: CartService,
    private http: HttpClient,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {} /* end ngOnInit */

  // Toolbar — recibe stats del catálogo hijo
  onCatalogStatsChange( stats: CatalogStats ): void {
    this.catalogQuery = stats.query;
    this.catalogTotal = stats.total;
    this.catalogGrandTotal = stats.grandTotal;
    this.catalogPage = stats.page;
    this.catalogTotalPages = stats.totalPages;
    this.catalogLimit = stats.limit;
  } /* end onCatalogStatsChange */

  onCatalogSearch( value: string ): void {
    // delega al hijo via referencia de template
    this.catalogRef?.onSearch( value );
  } /* end onCatalogSearch */

  onCatalogPageChange( page: number ): void {
    this.catalogRef?.onPageChange( page );
  } /* end onCatalogPageChange */

  onCatalogLimitChange( limit: number ): void {
    this.catalogRef?.onLimitChange( limit );
  } /* end onCatalogLimitChange */

  @ViewChild( PosCatalogComponent ) private catalogRef!: PosCatalogComponent;

  // Catálogo
  onProductAdd( p: Product ): void {
    this.cart.addProduct( p );
  } /* end onProductAdd */

  // Cliente
  onCustomerSelected( c: Customer | null ): void {
    this.selectedCustomer.set( c );
  } /* end onCustomerSelected */

  // Carrito
  onCartCleared(): void {
    this.saleError.set('');
  } /* end onCartCleared */

  onSaleCanceled(): void {
    this.selectedCustomer.set( null );
    this.saleError.set('');
  } /* end onSaleCanceled */

  // Venta
  onSaleConfirmed( event: CheckoutConfirmedEvent ): void {
    if ( this.cart.cartItems().length === 0 ) return;

    this.loading.set( true );
    this.saleError.set('');

    const body: {
      paymentMethod: string;
      items: { productId: string; quantity: number }[];
      customerId?: string
    } = {
      paymentMethod: event.paymentMethod,
      items: this.cart.cartItems().map( i => ({
        productId: i.product.id,
        quantity: i.quantity,
      })),
    };

    if ( event.customerId ) body.customerId = event.customerId;

    const productNames = new Map(
      this.cart.cartItems().map( i => [ i.product.id, i.product.name ])
    );

    this.http.post<any>(`${ environment.apiUrl }/sales`, body ).subscribe({
      next: ( res ) => {
        this.ticket.set( res.ticket as Ticket );
        this.cart.clear();
        this.loading.set( false );

        // 🔄 refresh catálogo después de venta
        this.catalogRef?.onPageChange(this.catalogPage);

        setTimeout(() => {
          this.toastService.saleCompleted();
        }, 0);
      },
      error: ( err ) => {
        this.loading.set( false );
        this.saleError.set( this.formatError( err, productNames ));
      },
    });
  } /* end onSaleConfirmed */

  newSale(): void {
    this.ticket.set( null );
    this.selectedCustomer.set( null );
    this.saleError.set('');
  } /* end newSale */

  private formatError( err: any, productNames: Map<string, string> ): string {
    const status = err?.status;
    const body = err?.error;
    if ( status === 400 && body?.details?.length ) {
      const d = body.details[0];
      const name = productNames.get( d.productId ) ?? 'un producto';
      return `Stock insuficiente para ${ name }. ${ d.message }`;
    }
    if ( status === 422 && body?.details?.length ) {
      return `Datos inválidos: ${ body.details[0].message }`;
    }
    if ( status === 404 ) {
      return body?.error === 'Customer not found'
        ? 'No pudimos confirmar el cliente. Intenta de nuevo o vende sin él.'
        : 'Producto o cliente no encontrado.';
    }
    if ( status === 0 ) return 'No hay conexión con el servidor.';
    return 'No pudimos procesar la venta. Intenta de nuevo.';
  } /* end formatError */

} /* end SalePageComponent */ 