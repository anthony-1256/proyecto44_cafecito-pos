/* customers-form.component.ts */
import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  Validators,
  AbstractControl
} from '@angular/forms';
import { CustomersService } from '../../services/customers.service';
import { Customer } from '../../models/customer.model';

// Validador personalizado: email o teléfono con +
function emailOrPhone(control: AbstractControl) {
  const value = control.value ?? '';
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRegex = /^\+\d{7,15}$/;
  if (emailRegex.test(value) || phoneRegex.test(value)) return null;
  return { emailOrPhone: true };
}

@Component({
  selector: 'app-customer-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  template: `

    <div class="card stack"
      style="max-width:560px; margin:0 auto; height: 100%; max-height: 100%; display:flex; flex-direction:column; overflow:hidden;">

      <!-- TITLE -->
      <div style="flex-shrink:0; padding-bottom:10px;
        border-bottom:1px solid var(--border); margin-bottom:10px;">

        @if ( showTitle ) {
          <div>
            <h2 style="margin: 0;">
              {{ customer ? 'Editar cliente' : 'Nuevo cliente' }}
            </h2>
            <p class="muted" style="margin:4px 0 0 0;">
              Regístralo para aplicar descuentos por compras frecuentes.
            </p>
          </div>
        }
      </div> <!-- END TITLE -->

      <!-- FORM -->
      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="stack"
        novalidate style="flex: 1; display: flex; flex-direction: column;
        min-height: 0; overflow: hidden;">

        <!-- INPUTS & ERRORS -->
        <div style="flex: 1; min-height: 0; overflow-y: auto; display: flex;
          flex-direction: column; gap: 14px; padding-right: 6px;">
        
          <!-- CUSTOMER NAME -->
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
              placeholder="Ej. Juan García" autocomplete="name" />

            <div style="min-height: 18px;">

              @if (form.get('name')?.touched && form.get('name')?.errors?.['required']) {
                <span class="muted" style="color:var(--danger);
                font-size:13px">
                  El nombre es obligatorio.
                </span>
              }

              @if (form.get('name')?.touched && form.get('name')?.errors?.['minlength']) {
                <span class="muted" style="color:var(--danger);
                  font-size:13px">
                  Mínimo 2 caracteres.
                </span>
              }

              @if (form.get('name')?.touched && form.get('name')?.errors?.['maxlength']) {
                <span class="muted" style="color:var(--danger);
                  font-size:13px">
                  Máximo 100 caracteres.
                </span>
              }
            </div> <!-- END SLOT FIJO -->
          </div> <!-- END PRODUCT NAME -->
  
          <!-- EMAIL OR PHONE -->
          <div class="stack" style="gap: 6px; min-height: 85px;">

            <!-- LABEL + HINT -->
            <div style="display: flex; justify-content: ;
              align-items:center;">
              <label class="muted" style="font-size:13px;font-weight:600">
                Email / Teléfono
              </label>
              <span class="muted" style="font-size:12px">
                Email válido / Teléfono con código de país (ej. +525512345678).
              </span>
            </div>

            <!-- INPUT -->
            <input
              class="input"
              formControlName="phoneOrEmail"
              type="text"
              placeholder="cliente@correo.com o +525512345678"
              autocomplete="email" />

            <!-- ERROR SLOT FIJO -->
            <div style="min-height: 18px;">

              @if (
                form.get('phoneOrEmail')?.touched &&
                form.get('phoneOrEmail')?.errors?.['required']
              ) {
                <span class="muted" style="color:var(--danger);
                  font-size:13px">
                  Este campo es obligatorio.
                </span>
              }

              @if (
                form.get('phoneOrEmail')?.touched &&
                form.get('phoneOrEmail')?.errors?.['emailOrPhone']
              ) {
                <span class="muted" style="color:var(--danger);font-size:13px">
                  Formato inválido. Usa email o teléfono con +.
                </span>
              }
            </div> <!-- ERROR SLOT FIJO -->
          </div> <!-- END EMAIL OR PHONE -->
  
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

        </div> <!-- END INPUTS & ERRORS-->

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
  
            <!-- SAVE CHANGES / SAVE CUSTOMER -->
            <button
              type="submit"
              class="btn btn-primary"
              [disabled]="form.invalid || loading">
              {{ loading ? 'Guardando…' : ( customer ? 'Guardar cambios' : 'Registrar cliente') }}
            </button>

          </div> <!-- end reo-between-->

        </div> <!-- END ACTIONS -->
        
      </form> <!-- END FORM -->

    </div> <!-- END CARD-STACK -->

  `,
})
export class CustomerFormComponent {

  @Input() customer: Customer | null = null;
  @Input() showTitle = true;
  @Input() showCancel = false;

  @Output() created = new EventEmitter< Customer >();
  @Output() cancel = new EventEmitter< void >();

  private fb = inject( FormBuilder );

  form = this.fb.group({
    name: [
      '',
      [ Validators.required, Validators.minLength(2), Validators.maxLength( 100 )],
    ],
    phoneOrEmail: [ '', [ Validators.required, emailOrPhone ]],
  });  
  
  loading = false;
  successMessage = '';
  errorMessage = '';
  
  constructor(    
    private customersService: CustomersService
  ) {}

  ngOnInit() {
    if ( this.customer ) {
      this.form.patchValue({
        name: this.customer.name,
        phoneOrEmail: this.customer.phoneOrEmail,
      });
    }
  } /* end ngOnInit */

  onSubmit() {
    if ( this.form.invalid ) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    const { name, phoneOrEmail } = this.form.value;

    const payload = {
      name: name!,
      phoneOrEmail: phoneOrEmail!
    };

    const request = this.customer?.id
      ? this.customersService.update(this.customer.id, payload)
      : this.customersService.create( payload );

      request.subscribe({
        next: ( customer ) => {
          
          this.form.reset();
          this.loading = false;
          this.created.emit( customer );
        },
        error: ( err ) => {

          const details = err.error?.details;

          this.errorMessage = details
            ? details.map(( d: { message: string }) => d.message).join(', ')
            : err.error?.error || 'No pudimos registrar el cliente';

          this.loading = false;
        },
      });
  } /* end onSubmit */

} /* end customerFormComponent */