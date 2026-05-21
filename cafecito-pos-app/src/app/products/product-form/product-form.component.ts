/* product-form.component.ts */
import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import {
  ReactiveFormsModule,
  FormBuilder,
  Validators
} from '@angular/forms';
import { ProductsService } from '../../services/products.service';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  template: `

    <div class="card stack"
      style="max-width:560px; margin:0 auto; height: 100%; max-height: 100%; display:flex; flex-direction:column; overflow:hidden;">

      <!-- TITTLE -->
      <div style="flex-shrink:0; padding-bottom:10px;
        border-bottom:1px solid var(--border); margin-bottom:10px;">

        @if ( showTitle ) {
          <div>
            <h2 style="maring: 0">
              {{ product ? 'Editar producto' : 'Nuevo producto' }}
            </h2>
            <p class="muted" style="margin:4px 0 0 0;">
              Registro de productos para ajuste de stock y precios.
            </p>
          </div>
        }
      </div> <!-- END TITLE -->

      <!-- FORM -->
      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="stack"      
        novalidate style="flex: 1; display: flex; flex-direction: column;
        min-height: 0; overflow: hidden;">

        <!-- IMPUTS & ERRORS -->
        <div style="flex: 1; min-height: 0; overflow-y: auto; display: flex;
          flex-direction: column; gap: 14px; padding-right: 6px;">
          
          <!-- PRODUCT NAME -->
          <div class="stack" style="gap: 6px; min-height: 85px;">

            <!-- LABEL + HINT -->
            <div style="display:flex; justify-content:space-between;
              align-items:center;">
              <label class="muted" style="font-size:13px;font-weight:600">
                Nombre
              </label>
            </div>

            <!-- INPUT -->
            <input
              class="input" formControlName="name" type="text"
              placeholder="Ej. Café Americano" autocomplete="name" />
            
            
            <div style="min-height: 18px;">

              @if (form.get('name')?.touched && form.get('name')?.errors?.['required']) {
                <span class="muted" style="color:var(--danger);font-size:13px">
                  El nombre del producto es obligatorio.
                </span>
              }

              @if (form.get('name')?.touched && form.get('name')?.errors?.['minlength']) {
                <span class="muted" style="color:var(--danger); font-size:13px">
                  Mínimo 2 caracteres.
                </span>
              }

              @if (form.get('name')?.touched && form.get('name')?.errors?.['maxlength']) {
                <span class="muted" style="color:var(--danger);font-size:13px">
                  Máximo 100 caracteres.
                </span>
              }
            </div> <!-- ERROR SLOT FIJO -->
          </div> <!-- END PRODUCT NAME -->
    
          <!-- PRICE -->
          <div class="stack" style="gap: 6px; min-height: 85px;">

            <!-- LABEL + HINT -->
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <label class="muted" style="font-size:13px;font-weight:600">
                Precio
              </label>
              <span class="muted" style="font-size: 12px;">
                Número entero positivo (ej. 50.00).
              </span>
            </div>

            <!-- INPUT -->
            <input
              class="input"
              formControlName="price"
              type="number"
              placeholder="0.00"
              autocomplete="price" />

            <!-- ERROR SLOT FIJO -->
            <div style="min-height: 18px;">
              
              @if (
                form.get('price')?.touched &&
                form.get('price')?.errors?.['required']
              ) {
                <span class="muted" style="color:var(--danger);font-size:13px">
                  Este campo es obligatorio.
                </span>
              }

              @if (
                form.get('price')?.touched &&
                form.get('price')?.errors?.['min']
              ) {
                <span class="muted" style="color:var(--danger);font-size:13px">
                  El precio debe ser mayor a 0.
                </span>
              }
            </div> <!-- ERROR SLOT FIJO -->
          </div> <!-- END PRICE -->
    
          <!-- STOCK -->
          <div class="stack" style="gap: 6px; min-height: 85px;">
            
            <!-- LABEL + HINT -->
            <div style="display:flex; justify-content:space-between; align-items:center;">              
              <label class="muted" style="font-size:13px;font-weight:600">
                Stock
              </label>
              <span class="muted" style="font-size: 12px;">
                Número entero positivo (ej. 10).
              </span>
            </div>

            <!-- INPUT -->
            <input
              class="input"
              formControlName="stock"
              type="number"
              placeholder="0"
              autocomplete="stock" />

            <!-- ERROR SLOT FIJO -->
            <div style="min-height: 18px;">

              @if (
                form.get('stock')?.touched &&
                form.get('stock')?.errors?.['required']
              ) {
                <span class="muted" style="color:var(--danger);font-size:13px">
                  Este campo es obligatorio.
                </span>
              }

              @if (
                form.get('stock')?.touched &&
                form.get('stock')?.errors?.['min']
              ) {
                <span class="muted" style="color:var(--danger);font-size:13px">
                  El stock debe ser mayor o igual a 0.
                </span>
              }
            </div> <!-- ERROR SLOT FIJO -->
          </div> <!-- END STOCK -->
    
          <!-- ERRORS -->
          @if (errorMessage) {
            <div class="alert alert-error">
              {{ errorMessage }}
            </div>
          }
    
          @if (successMessage) {
            <div
              class="alert"
              style="background: rgba(107,142,78,0.08);
              color: var(--success); border: 1px solid rgba(107,142,78,0.2)">
              ✓ {{ successMessage }}
            </div>
          }        

        </div> <!-- END INPUTS & ERRORS -->

        <!-- ACTIONS -->
        <div>
          <div class="row-between">
            
            <!-- CANCEL -->
            @if (showCancel) {
              <button type="button" class="btn btn-ghost" (click)="cancel.emit()">
                Cancelar
              </button>
            } @else {
              <span></span>
            }

            <!-- SAVE CHANGES / SAVE PRODUCT -->
            <button
              type="submit"
              class="btn btn-primary"
              [disabled]="form.invalid || loading">
              {{ loading ? 'Guardando…' : ( product ? 'Guardar cambios' : 'Registrar producto') }}
            </button>

          </div> <!-- end row-between -->

        </div> <!-- END ACTIONS -->

      </form> <!-- END FORM -->

    </div> <!-- END CARD-STACK -->

  `,
})
export class ProductFormComponent {
  
  @Input() product: Product | null = null;
  @Input() showTitle = true;
  @Input() showCancel = false;
  @Output() created = new EventEmitter< Product >();
  @Output() cancel = new EventEmitter< void >();

  private fb = inject( FormBuilder );

  form = this.fb.group({
    name: [
      '',
      [ Validators.required, Validators.minLength(2), Validators.maxLength( 100 )],
    ],
    price: [ '', [ Validators.required, Validators.min(1) ]],
    stock: [ '' , [ Validators.required, Validators.min(1) ]],
  });

  loading = false;
  successMessage = '';
  errorMessage = '';

  constructor(
    private productService: ProductsService
  ) {}

  ngOnInit() {
    if ( this.product ) {
      this.form.patchValue({
        name: this.product.name,
        price: String(this.product.price),
        stock: String(this.product.stock),
      });
    }
  } /* end ngOnInit */

  onSubmit() {
    if ( this.form.invalid ) {
      this.form.markAllAsTouched();
      return;
    }
    
    this.loading = true;
    this.successMessage = '';
    this.errorMessage = '';
    
    const { name, price, stock } = this.form.value;
    
    const payload = {
      name: name!,
      price: Number(price),
      stock: Number(stock)
    };
    
    const request = this.product?.id
      ? this.productService.update(this.product.id, payload)
      : this.productService.create( payload );      
      
      request.subscribe({
        next: ( product ) => {         

          const isEdit = this.product?.id !== undefined;

          this.successMessage = isEdit
            ? `Producto "${ product.name }" actualizado.`
            : `Producto "${ product.name }" registrado.`;

          this.form.reset();
          this.loading = false;
          this.created.emit( product );
        },
        error: ( err ) => {          
          const details = err.error?.details;
          this.errorMessage = details
            ? details.map(( d: { message: string }) => d.message).join(', ')
            : err.error?.error || 'No pudimos registrar el producto';

          this.loading = false;
        },
      });
  } /* end onSubmit */

} /* end productFormComponent */
