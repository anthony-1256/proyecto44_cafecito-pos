/* pos-checkout-panel.component.ts */
import { Component, Input, Output, EventEmitter, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { Customer } from '../../models/customer.model';
import { CustomersService } from '../../services/customers.service';
import { CustomerFormComponent } from '../../customers/customer-form/customer-form.component';
import { CartService } from '../../services/cart.service';
import { ToastService } from '../../shared/services/toast.service';

type PaymentMethod = 'cash' | 'card' | 'transfer';

export interface CheckoutConfirmedEvent {
  customerId?: string;
  paymentMethod: PaymentMethod;
}

@Component({
  selector: 'app-pos-checkout-panel',
  standalone: true,
  imports: [ CommonModule, FormsModule, CustomerFormComponent ],
  template: `

    <!-- TOTALES -->
    <div class="stack" style="gap: 6px; margin-top: 8px;">
      <div style="padding-right: 15px; display: flex; justify-content: flex-end; gap: 16px;">
        <span class="muted">Subtotal</span>
        <span style="min-width: 70px; text-align: right;">\${{ cart.subtotal().toFixed(2) }}</span>
      </div>
      @if (estimatedDiscountPercent > 0) {
        <div style="padding-right: 15px; display: flex; justify-content: flex-end; gap: 16px; color: var(--success);">
          <span>Descuento {{ estimatedDiscountPercent }}%</span>
          <span style="min-width: 70px; text-align: right;">−\${{ estimatedDiscountAmount.toFixed(2) }}</span>
        </div>
      }
      <div style="padding-right: 15px; display: flex; justify-content: flex-end; gap: 16px; font-weight: 600;">
        <span>Total</span>
        <span style="min-width: 70px; text-align: right;">\${{ estimatedTotal.toFixed(2) }}</span>
      </div>
    </div>

    <!-- GRID: CLIENTE / MÉTODO DE PAGO / BOTONES -->
    <div style="
      display: grid;
      grid-template-columns: 4fr 2.5fr 3.5fr;
      gap: 10px;
      align-items: start;
      margin-top: 12px;
      padding: 10px;
      background: var(--bg-surface);
      border: 1px solid var(--text-muted);
      border-radius: 5px;">

      <!-- CLIENTE -->
      <div class="stack" style="gap: 6px; min-height: 100px; overflow: hidden;">
        <label class="muted" style="font-size: 14px; font-weight: 600;">Cliente:</label>
        @if (selectedCustomer(); as customer) {
          <div
            class="alert"
            style="margin:0; background: rgba(107,142,78,0.08); color: var(--success);">
            <div style="flex:1; min-width: 0;">
              <strong style="
                display: block;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                max-width: 100%;">{{ customer.name }}</strong>
              <div style="font-size:12px">{{ estimatedDiscountPercent }}% descuento</div>
            </div>
            <button class="btn btn-warning btn-sm" (click)="onClearCustomer()">Cambiar</button>
          </div>
        } @else {
          <input
            class="input"
            style="width: 100%;"
            type="text"
            placeholder="Buscar cliente..."
            [ngModel]="customerQuery()"
            (ngModelChange)="onCustomerSearch($event)"
          />

          <!-- ESPACIO RESERVADO PARA MENSAJES DE VALIDACIÓN -->
          <div style="min-height: 20px; font-size: 13px;">
            @if (searchingCustomers()) {
              <span class="muted">Buscando…</span>
            }
            @if (
              customerQuery() &&
              !searchingCustomers() &&
              customerResults().length === 0
            ) {
              <span class="muted">
                Sin resultados. Puedes
                <a (click)="onGeneralCustomer()">
                  <strong style="color:var(--primary); cursor: pointer;">vender sin cliente</strong>
                </a> o
                <a (click)="openNewCustomer()" style="color:var(--primary); cursor:pointer">
                  <strong>registrar uno nuevo</strong>
                </a>.
              </span>
            }
          </div>

          @if (customerResults().length > 0) {
            <div style="max-height: 120px; overflow-y: auto;">
              @for (c of customerResults(); track c.id) {
                <div class="customer-result" (click)="onSelectCustomer(c)">
                  <div style="min-width: 0; flex: 1;">
                    <strong style="
                      display: block;
                      white-space: nowrap;
                      overflow: hidden;
                      text-overflow: ellipsis;">{{ c.name }}</strong>
                    <div class="muted" style="font-size:12px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">{{ c.phoneOrEmail }}</div>
                  </div>
                  <span class="badge badge-accent">{{ c.isGeneral ? '0' : customersService.getDiscount(c.purchasesCount) }}%</span>
                </div>
              }
            </div>
          }

          @if (!customerQuery()) {
            <button
              class="btn btn-primary btn-sm"
              style="align-self: flex-start;"
              (click)="openNewCustomer()">
              + Registrar cliente nuevo
            </button>
          }
        }
      </div>

      <!-- MÉTODO DE PAGO -->
      <div class="stack" style="gap: 6px; min-height: 120px;">
        <label class="muted" style="font-size: 14px; font-weight: 600;">Método de pago:</label>
        <select
          class="input"
          style="width: 100%;"
          [ngModel]="paymentMethod()"
          (ngModelChange)="paymentMethod.set($event)">
          <option value="cash">Efectivo</option>
          <option value="card">Tarjeta</option>
          <option value="transfer">Transferencia</option>
        </select>
      </div>

      <!-- BOTONES -->
      <div style="display: flex; flex-direction: column; justify-content: flex-end; gap: 6px; overflow: hidden;">
        @if (saleError) {
          <div class="alert alert-error" style="font-size: 12px; padding: 6px 8px;">{{ saleError }}</div>
        }

        <button
          class="btn btn-warning btn-sm"
          style="width: 100%; font-size: 12px; white-space: nowrap;
            overflow: hidden; text-overflow: ellipsis;
            padding-top: 10px; padding-bottom: 10px;"
          [disabled]="cart.cartItems().length === 0"
          (click)="onClearCart()">
          🗑 Vaciar
        </button>

        <button
          class="btn btn-danger btn-sm"
          style="width: 100%; font-size: 12px; white-space: nowrap;
            overflow: hidden; text-overflow: ellipsis;
            padding-top: 10px; padding-bottom: 10px;"
          [disabled]="cart.cartItems().length === 0"
          (click)="onCancelSale()">
          ✕ Cancelar
        </button>

        <button
          class="btn btn-primary btn-sm"
          style="width: 100%; font-size: 12px; white-space: nowrap;
            overflow: hidden; text-overflow: ellipsis;
            padding-top: 10px; padding-bottom: 10px;"
          [disabled]="cart.cartItems().length === 0 || loading"
          (click)="onConfirmSale()">
          {{ loading ? 'Procesando…' : '✓ Cobrar $' + estimatedTotal.toFixed(2) }}
        </button>

      </div>

    </div>

    <!-- MODAL: NUEVO CLIENTE -->
    @if (showNewCustomer()) {
      <div
        (click)="showNewCustomer.set(false)"
        style="
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.4);
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;">

        <div
          (click)="$event.stopPropagation()"
          style="
            background: white;
            border-radius: 12px;
            padding: 24px;
            width: 100%;
            max-width: 480px;
            box-shadow: 0 8px 32px rgba(0,0,0,0.18);">

          <app-customer-form
            [showCancel]="true"
            (created)="onCustomerCreated($event)"
            (cancel)="showNewCustomer.set(false)"
          />

        </div>
      </div>
    }

  `,  
})
export class PosCheckoutPanelComponent  {

  @Input() loading: boolean = false; /* <-- ajuste pc#0021 */
  @Input() saleError: string = ''; /* <-- ajuste pc#0021 */
  @Input() estimatedDiscountPercent: number = 0; /* <-- ajuste pc#0021 */
  @Input() estimatedDiscountAmount: number = 0; /* <-- ajuste pc#0021 */
  @Input() estimatedTotal: number = 0; /* <-- ajuste pc#0021 */
  @Input() set customer( value: Customer | null ) { /* <-- ajuste pc#0021 */
    this.selectedCustomer.set( value );
  }

  @Output() saleConfirmed = new EventEmitter<CheckoutConfirmedEvent>(); /* <-- ajuste pc#0021 */
  @Output() customerSelected = new EventEmitter<Customer | null>(); /* <-- ajuste pc#0021 */
  @Output() cartCleared = new EventEmitter<void>(); /* <-- ajuste pc#0021 */
  @Output() saleCanceled = new EventEmitter<void>(); /* <-- ajuste pc#0021 */

  selectedCustomer = signal<Customer | null>(null);
  customerQuery = signal('');
  customerResults = signal<Customer[]>([]);
  searchingCustomers = signal(false);
  showNewCustomer = signal(false);
  paymentMethod = signal<PaymentMethod>('cash');

  private customerSearchTimeout: ReturnType<typeof setTimeout> | null = null;

  constructor(
    public cart: CartService,
    public customersService: CustomersService,
    private toastService: ToastService
  ) {}

  onCustomerSearch( value: string ): void {
    this.customerQuery.set( value );
    if ( this.customerSearchTimeout ) clearTimeout( this.customerSearchTimeout );
    if ( !value.trim() ) {
      this.customerResults.set([]);
      this.searchingCustomers.set(false);
      return;
    }
    this.searchingCustomers.set(true);
    this.customerSearchTimeout = setTimeout(() => {
      this.customersService.getAll( value ).subscribe({
        next: (res) => {
          this.customerResults.set( res.data );
          this.searchingCustomers.set(false);
        },
        error: ( err: unknown ) => {
          this.customerResults.set([]);
          this.searchingCustomers.set(false);
          this.toastService.httpError( err );
        },
      });
    }, 250);
  } /* end onCustomerSearch */

  onSelectCustomer( c: Customer ): void {
    this.selectedCustomer.set( c );
    this.customerResults.set([]);
    this.customerQuery.set('');
    this.customerSelected.emit( c );
  } /* end onSelectCustomer */

  onClearCustomer(): void {
    this.selectedCustomer.set(null);
    this.customerSelected.emit(null);
  } /* end onClearCustomer */

  onGeneralCustomer(): void {
    this.customersService.getGeneral().subscribe({
      next: ( customer ) => {
        this.onSelectCustomer( customer );
        this.toastService.customerCreated();
      },
      error: ( err: unknown ) => {
        this.toastService.httpError( err );
      }
    });
  } /* end onGeneralCustomer */

  openNewCustomer(): void {
    this.showNewCustomer.set(true);
  } /* end openNewCustomer */

  onCustomerCreated( c: Customer ): void {
    this.showNewCustomer.set(false);
    this.onSelectCustomer( c );
    this.toastService.customerCreated();
  } /* end onCustomerCreated */

  onClearCart(): void {
    this.cart.clear();
    this.toastService.cartCleared();
    this.cartCleared.emit();
  } /* end onClearCart */

  onCancelSale(): void {
    this.cart.clear();
    this.onClearCustomer();
    this.customerQuery.set('');
    this.customerResults.set([]);
    this.paymentMethod.set('cash');
    this.toastService.saleCanceled();
    this.saleCanceled.emit();
  } /* end onCancelSale */

  onConfirmSale(): void {
    this.saleConfirmed.emit({
      customerId: this.selectedCustomer()?.id,
      paymentMethod: this.paymentMethod(),
    });
  } /* end onConfirmSale */

  resetAfterSale(): void {
    this.selectedCustomer.set(null);
    this.customerQuery.set('');
    this.customerResults.set([]);
    this.paymentMethod.set('cash');
    this.customerSelected.emit(null);
  } /* end resetAfterSale */

} /* end PosCheckoutPanelComponent */