/* pos-cart.component.ts */
import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CartService } from '../../services/cart.service';
import { ToastService } from '../../shared/services/toast.service';
@Component({
  selector: 'app-pos-cart',
  standalone: true,
  imports: [ CommonModule ],
  template: `

    <div  style="
      display: flex;
      flex-direction: column;
      height: 100%;
      max-height: 100%;
      min-height: 0;
      overflow: hidden;">

      <h2 style="margin: 0; flex-shrink: 0;  ">🛒 Venta actual</h2>

      <!-- ZONA SCROLLABLE -->
      <div style="
        flex: 1;
        overflow-y: auto;
        min-height: 0;
        padding-right: 4px;">

        <!-- CARRITO VACIO -->
        @if (cart.cartItems().length === 0) {
          <div class="empty-state" style="padding:24px 8px">
            <p>Agrega productos del catálogo para empezar la venta.</p>
          </div>

        <!-- ITEMS DE CARRITO -->
        } @else {
          <table style="width: 100%; border-collapse: collapse; table-layout: fixed;">
            <colgroup>
              <col style="width: 35%;">  <!-- nombre -->
              <col style="width: 20%;">  <!-- precio c/u -->
              <col style="width: 20%;">  <!-- controles -->
              <col style="width: 15%;">  <!-- total línea -->
              <col style="width: 10%;">  <!-- eliminar -->
            </colgroup>
            <tbody>
              @for (item of cart.cartItems(); track item.product.id) {
                <tr style="border-bottom: 1px solid var(--border);">

                  <!-- NOMBRE -->
                  <td style="
                    padding: 6px 4px;
                    font-weight: 600;
                    font-size: 14px;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;">
                    {{ item.product.name }}
                  </td>

                  <!-- PRECIO C/U -->
                  <td class="muted" style="padding: 6px 4px; font-size: 13px; white-space: nowrap;">
                    \${{ item.product.price.toFixed(2) }} c/u
                  </td>

                  <!-- CONTROLES DE CANTIDADES -->
                  <td style="padding: 6px 4px;">
                    <div class="qty-control" style="display: flex; align-items: center; gap: 4px;">
                      <button
                        (click)="onUpdateQuantity(item.product.id, item.quantity - 1)"
                        aria-label="Quitar uno">−</button>
                      <span style="min-width: 20px; text-align: center;">{{ item.quantity }}</span>
                      <button
                        (click)="onUpdateQuantity(item.product.id, item.quantity + 1)"
                        [disabled]="item.quantity >= item.product.stock"
                        aria-label="Agregar uno">+</button>
                    </div>
                  </td>

                  <!-- TOTAL DE LÍNEA -->
                  <td style="padding: 6px 4px; text-align: right; font-size: 14px; color: var(--muted); white-space: nowrap;">
                    \${{ (item.product.price * item.quantity).toFixed(2) }}
                  </td>

                  <!-- ELIMINAR -->
                  <td style="padding: 6px 4px; text-align: center;">
                    <button
                      class="btn btn-danger btn-sm"
                      (click)="onRemoveProduct(item.product.id)">
                      🗑️
                    </button>
                  </td>

                </tr>
              }
            </tbody>
          </table>
        }
      </div>
    </div>

  `,  
})
export class PosCartComponent {

   @Output() cartCleared = new EventEmitter<void>(); /* <-- ajuste pc#0021 */
  @Output() saleCanceled = new EventEmitter<void>(); /* <-- ajuste pc#0021 */

  private cartUpdateTimeouts = new Map<string, ReturnType<typeof setTimeout>>();

  constructor(
    public cart: CartService,
    private toastService: ToastService
  ) {}

  onRemoveProduct( productId: string ): void {
    const name = this.cart.cartItems().find( i => i.product.id === productId )?.product.name ?? 'Producto';
    this.cart.removeProduct( productId );
    this.toastService.cartItemRemoved( name );
  } /* end onRemoveProduct */

  onUpdateQuantity( productId: string, quantity: number ): void {
    this.cart.updateQuantity( productId, quantity );

    const existing = this.cartUpdateTimeouts.get( productId );
    if ( existing ) clearTimeout( existing );

    const timeout = setTimeout(() => {
      const item = this.cart.cartItems().find( i => i.product.id === productId );
      const name = item?.product.name ?? 'Producto';
      const qty = item?.quantity ?? quantity;
      this.toastService.cartUpdated( name, qty );
      this.cartUpdateTimeouts.delete( productId );
    }, 3000);

    this.cartUpdateTimeouts.set( productId, timeout );
  } /* end onUpdateQuantity */

} /* end PosCartComponent */