/* pagination.component.ts */
import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [ CommonModule ],
  template: `

    <div class="pagination">      
      <div class="row w-100 align-items-center">
        @if ( totalPages >= 1 ) {        

          <!-- BOTONES DE NAVEGACIÓN -->
          <div
            class="col-md-5 d-flex align-items-center justify-content-between">
            
            <!-- IZQUIERDA -->
            <div
              class="col-md-3 d-flex justify-content-end align-items-center gap-1">
              @if ( page > 1 ) {
                <button
                  class="btn btn-sm"
                  [class.btn-secondary]="page > 1"
                  [class.btn-light]="page === 1"
                  (click)="goTo(1)"
                  [disabled]="page === 1"
                  >
                  «
                </button>
                
                <button
                  class="btn btn-sm"
                  [class.btn-secondary]="page > 1"
                  [class.btn-light]="page === 1"
                  (click)="goTo(page - 1)"
                  [disabled]="page === 1"
                  >
                  ‹
                </button>
              }
            </div>
            
            <!-- CENTRO -->
            <div
              class="col-md-6 d-flex justify-content-center align-items-center gap-1">
              <!-- Primera página -->
              <button
                class="btn btn-sm"
                [class.btn-primary]="page === 1"
                [class.btn-secondary]="page !== 1"
                (click)="goTo(1)"
              >
                1
              </button>
    
              <!-- Ellipsis izquierda -->
              @if ( page > 3 ) {
                <span class="muted">...</span>
              }
    
              <!-- Rango dinámico -->
              @for ( p of pagesArray(); track p ) {
                @if ( p !== 1 && p !== totalPages ) {
                  <button
                    class="btn btn-sm"
                    [class.btn-primary]="p === page"
                    [class.btn-secondary]="p !== page"
                    (click)="goTo(p)"
                    style="font-weight: 600;"
                  >
                    {{ p }}
                  </button>
                }
              }
    
              <!-- Ellipsis derecha -->
              @if ( page < totalPages - 2 ) {
                <span class="muted">...</span>
              }
    
              <!-- Última página -->
              @if ( totalPages > 1 ) {
                <button
                  class="btn btn-sm"
                  [class.btn-primary]="page === totalPages"
                  [class.btn-secondary]="page !== totalPages"
                  (click)="goTo(totalPages)"
                  >
                  {{ totalPages }}
                </button>
              }
            </div>

            <!-- DERECHA -->
            <div
              class="col-md-2 d-flex justify-content-start align-items-center gap-1">
              @if ( page < totalPages ) {
                
                <button
                class="btn btn-sm"
                [class.btn-secondary]="page < totalPages"
                [class.btn-light]="page === totalPages"
                (click)="goTo(page + 1)"
                  [disabled]="page === totalPages"
                >
                  ›
                </button>
    
                <button
                  class="btn btn-sm"
                  [class.btn-secondary]="page < totalPages"
                  [class.btn-light]="page === totalPages"
                  (click)="goTo(totalPages)"
                  [disabled]="page === totalPages"
                >
                  »
                </button>
              }            
            </div>  
          </div>
          
          <!-- LIMIT POR PAGINA -->
          <div class="col-md-3 d-flex justify-content-end">
            <div class="admin-toolbar"
              style="display: flex; align-items: center; gap: 8px; padding: 4px 8px;">
              <label class="muted" style="font-size: 13px; margin-right: 8px;">
                Mostar:
              </label>
              <select style="70px" (change)="onLimitChange($any($event.target).value)">
                <option value="10">10</option>
                <option value="20">20</option>
                <option value="50">50</option>
              </select>        
            </div>            
          </div>          

        }
      </div>      
    </div> <!-- end pagination -->
  `,  
})
export class PaginationComponent {

  @Input() page: number =1;
  @Input() totalPages: number = 1;

  @Output() pageChange = new EventEmitter< number >();

  @Input() limit: number = 10;
  @Output() limitChange = new EventEmitter< number >();

  prev(): void {
    if ( this.page > 1 ) {
      this.pageChange.emit( this.page -1 );
    }
  } /* end prev */

  next(): void {
    if ( this.page < this.totalPages ) {
      this.pageChange.emit( this.page + 1 );
    }
  } /* end next */

  goTo( page: number ) {
    if ( page !== this.page ) {
      this.pageChange.emit(page);
    }
  } /* end goTo */

  pagesArray(): number[] {
    const total = this.totalPages;
    const current = this.page;

    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);

    const pages: number[] = [];

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    return pages;
  } /* end pagesArray */

  onLimitChange( value: string ) {
    this.limitChange.emit( Number(value));
  } /* end onLimitChange */

} /* end paginationComponent */