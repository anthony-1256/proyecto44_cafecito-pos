/* pos-ticket.component.ts */
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

type PaymentMethod = 'cash' | 'card' | 'transfer';

export interface TicketItem {
  name: string;
  qty: number;
  unitPrice: number;
  lineTotal: number;
}

export interface Ticket {
  saleId: string;
  timestamp: string;
  storeName: string;
  items: TicketItem[];
  subtotal: number;
  discount: string;
  total: number;
  paymentMethod: PaymentMethod;
}

@Component({
  selector: 'app-pos-ticket',
  standalone: true,
  imports: [ CommonModule ],
  template: `
    
    <div style="
      display: flex;
      flex-direction: column;
      height: 100%;">

      <!-- ENCABEZADO + BOTÓN X (oculto en print) -->
      <div class="pos-ticket-no-print" style="
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;">
        <h2 style="margin: 0;">🧾 Ticket de venta</h2>
        <button
          class="btn btn-ghost btn-sm"
          (click)="closed.emit()"
          style="font-size: 18px; font-weight: 700; line-height: 1;">
          ✕
        </button>
      </div>

      <!-- FILA: TICKET IZQUIERDA + BOTONES DERECHA -->
      <div style="
        display: flex;
        flex-direction: row;
        gap: 12px;
        flex: 1;
        align-items: flex-start;">

        <!-- CUERPO DEL TICKET -->
        <div class="pos-ticket-print" style="
          border: 2px dashed #ccc;
          border-radius: 8px;
          padding: 16px;
          font-family: monospace;
          font-size: 12px;
          width: 280px;
          flex-shrink: 0;">
          <!--
            ANCHOS DE TICKET:
            Ancho | Uso
            280px | Actual en tu proyecto
            302px | Equivalente a papel 80mm a 96dpi
            226px | Equivalente a papel 58mm a 96dpi
            320px | Pantallas pequeñas / móvil
            384px | Impresoras térmicas de alta resolución
          -->

          <div style="text-align: center; font-size: 18px; font-weight: 700; margin-bottom: 4px;">
            {{ ticket.storeName }}
          </div>

          <div style="text-align: center; font-size: 12px; color: #666; margin-bottom: 12px;">
            {{ formatDate(ticket.timestamp) }}<br>
            Venta #{{ ticket.saleId.slice(-8) }}
          </div>

          <hr style="border: none; border-top: 1px dashed #ccc; margin: 8px 0;">

          <!-- TABLA DEL TICKET -->
          <table style="width: 100%; border-collapse: collapse; table-layout: fixed;">
            <colgroup>
              <col style="width: 60%;">  <!-- nombre -->
              <col style="width: 15%;">  <!-- cantidad -->
              <col style="width: 25%;">  <!-- precio -->
            </colgroup>
            <tbody>
              @for (item of ticket.items; track item.name) {
                <tr>
                  <td style="
                    padding: 3px 4px 3px 0;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;">{{ item.name }}</td>
                  <td style="
                    padding: 3px 4px;
                    text-align: center;
                    white-space: nowrap;">× {{ item.qty }}</td>
                  <td style="
                    padding: 3px 0 3px 4px;
                    text-align: right;
                    white-space: nowrap;">\${{ item.lineTotal.toFixed(2) }}</td>
                </tr>
              }
            </tbody>
          </table>

          <hr style="border: none; border-top: 1px dashed #ccc; margin: 8px 0;">

          <div style="display: flex; justify-content: space-between; padding: 3px 0; color: #666;">
            <span>Subtotal</span>
            <span>\${{ ticket.subtotal.toFixed(2) }}</span>
          </div>

          <div style="display: flex; justify-content: space-between; padding: 3px 0; color: #666;">
            <span>Descuento</span>
            <span>{{ ticket.discount }}</span>
          </div>

          <div style="
            display: flex;
            justify-content: space-between;
            padding: 6px 0;
            font-weight: 700;
            font-size: 16px;
            border-top: 1px solid #333;
            margin-top: 4px;">
            <span>TOTAL</span>
            <span>\${{ ticket.total.toFixed(2) }}</span>
          </div>

          <hr style="border: none; border-top: 1px dashed #ccc; margin: 8px 0;">

          <div style="display: flex; justify-content: space-between; padding: 3px 0; color: #666;">
            <span>Pago</span>
            <span>{{ paymentLabel(ticket.paymentMethod) }}</span>
          </div>

          <div style="text-align: center; font-size: 12px; color: #666; margin-top: 16px;">
            ¡Gracias por tu compra! ☕
          </div>

        </div>

        <!-- BOTONES LATERALES (ocultos en print) -->
        <div class="pos-ticket-no-print" style="
          display: flex;
          flex-direction: column;
          gap: 10px;
          flex: 1;">
          <button
            class="btn btn-ghost"
            style="width: 100%;"
            (click)="closed.emit()">
            ✕ Sin ticket
          </button>
          <button
            class="btn btn-primary"
            style="width: 100%;"
            (click)="printTicket()">
            🖨 Imprimir ticket
          </button>
        </div>

      </div>

    </div>

  `,  
})
export class PosTicketComponent {

  @Input({ required: true }) ticket!: Ticket;
  @Output() closed = new EventEmitter<void>(); /* <-- ajuste pc#0021 */

  printTicket(): void {
    window.print();
  } /* end printTicket */

  formatDate( iso: string ): string {
    try {
      return new Date( iso ).toLocaleString( 'es-MX', {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
    } catch {
      return iso;
    }
  } /* end formatDate */

  paymentLabel( m: PaymentMethod ): string {
    return { cash: 'Efectivo', card: 'Tarjeta', transfer: 'Transferencia' }[m];
  } /* end paymentLabel */

}  /* end PostTicketComponent*/