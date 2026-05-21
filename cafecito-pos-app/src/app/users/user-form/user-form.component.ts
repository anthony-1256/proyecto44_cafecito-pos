/* user-form.component.ts */
import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  inject,
  Input,
  OnInit,
  Output,
  signal
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { User } from '../../models/auth.model';
import { UserService } from '../../services/user.service';
import { ToastService } from '../../shared/services/toast.service';
import { AbstractControl } from '@angular/forms';

function passwordStrength( control: AbstractControl ) {

  const value = control.value ?? '';

  const hasUpperCase = /[A-Z]/.test( value );
  const hasNumber = /\d/.test( value );

  if ( hasUpperCase && hasNumber ) {
    return null;
  }

  return {
    passwordStrength: true
  };
}

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [
    CommonModule,    
    ReactiveFormsModule
],
  template: `

    <div class="card stack"
      style="max-width:560px; margin:0 auto; height:100%; max-height:100%;
      display:flex; flex-direction:column; overflow:hidden;">
        
        <!-- TITLE -->
        <div style="flex-shrink:0; padding-bottom:10px;
          border-bottom:1px solid var(--border); margin-bottom:10px;">
          
          <div>
            @if ( mode === 'create_admin' ) {
              <h3>Nuevo administrador</h3>
            }
            @if ( mode === 'create_cashier' ) {
              <h3>Nuevo cashier</h3>
            }
            @if ( mode === 'edit_password' ) {
              <h3>Actualizar contraseña</h3>
            }
          </div>

          <!-- IDENTIFICADOR USUARIO EN EDICIÓN -->
          @if ( mode === 'edit_password' && user ) {
            <div
              style="
                background: #f8f9fa;
                border-radius: 6px;
                padding: 10px 14px;
                display: flex;
                flex-direction: column;
                gap: 4px;">

              <span style="font-size: 13px;">
                👤 <strong>{{ user.name }}</strong>
              </span>

              <span
                class="muted"
                style="font-size: 12px;">
                ✉️ {{ user.email }}
              </span>
            
            </div>
          }      
      </div> <!-- END TITLE -->

      <!-- FORM -->
      <form [formGroup]="form" (ngSubmit)="submit()" class="stack" novalidate
        style="flex: 1; display: flex; flex-direction: column; min-height: 0;
          overflow: hidden;">

        <!-- IMPUTS & ERRORS -->
        <div style="flex: 1; min-height: 0; overflow-y: auto; display: flex;
          flex-direction: column; gap: 14px; padding-right: 6px;">

          <!-- USER NAME -->
          @if ( mode !== 'edit_password' ) {
            <div class="stack"
              style="
                gap: 6px;
                min-height: 85px;">
              
              <!-- LABEL+ HINT -->
              <div style="
                display: flex;
                justify-content: space-between;
                align-items: center;">

                <label
                  class="muted"
                  style="
                    font-size:13px;
                    font-weight:600">
                  Nombre
                </label>

                <span
                  class="muted"
                  style="font-size:12px;">
                  Mínimo 2 caracteres.
                </span>

              </div>

              <!-- INPUT -->
              <input
                class="input"
                type="text"
                formControlName="name"
                placeholder="Ej. Juan Pérez" />

              <!-- ERROR SLOT -->
              <div style="min-height: 18px;">

                @if (
                  form.get('name')?.touched &&
                  form.get('name')?.errors?.['required']
                ) {
                  <span
                    class="muted"
                      style="
                        color:var(--danger);
                        font-size:13px">
                      El nombre es obligatorio.
                  </span>
                }

                @if (
                  form.get('name')?.touched &&
                  form.get('name')?.errors?.['minlength']
                ) {
                  <span
                    class="muted"
                    style="
                      color:var(--danger);
                      font-size:13px">
                    Mínimo 2 caracteres.
                  </span>
                }
              
              </div>
            </div>
          } <!-- END USER NAME -->

          <!-- EMAIL -->
          @if ( mode !== 'edit_password' ) {
            <div class="stack"
              style="
                gap: 6px;
                min-height: 85px;">

              <!-- LABEL + HINT -->
              <div style="
                display: flex;
                justify-content: space-between;
                align-items: center;">

                <label
                  class="muted"
                  style="
                    font-size: 13px;
                    font-weight: 600">
                  Email
                </label>

                <span
                  class="muted"
                  style="font-size: 12px;">
                  Email válido, ej. correo@example.com
                </span>

              </div>

              <!-- INPUT -->
              <input
                class="input"
                type="email"
                formControlName="email"
                placeholder="Ej. usuario@email.com" />

              <!-- ERROR SLOT -->
              <div style="min-height: 18px;">

                @if (
                  form.get('email')?.touched &&
                  form.get('email')?.errors?.['required']
                ) {
                  <span
                    class="muted"
                    style="
                      color: var(--danger);
                      font-size: 13px">
                    El email es obligatorio.
                  </span>
                }

                @if (
                  form.get('email')?.touched &&
                  form.get('email')?.errors?.['email']
                ) {
                  <span
                    class="muted"
                    style="
                      color: var(--danger);
                      font-size: 13px">
                    Debe ser un email válido.
                  </span>
                }
              </div>
            </div> <!-- end stack -->
          } <!-- END EMAIL -->

          <!-- PASSWORD -->          
          <div class="stack" style="gap: 6px; min-height: 85px;">

            <!-- LABEL + HINT -->
            <div style=" display: flex; justify-content: space-between;
              align-items: center;">

              <label class="muted"
                style="font-size: 13px; font-weight: 600">
                  @if ( mode === 'edit_password' ) {
                    Nueva contraseña
                  } @else {
                    Contraseña
                  }
              </label>

              <span
                class="muted"
                style="font-size:12px;">
                8+ caracteres, 1 mayúscula y 1 número.
              </span>

            </div>

            <!-- INPUT -->
            <input
              class="input"
              type="password"
              formControlName="password"
              placeholder="••••••••" />

            <!-- ERROR SLOT -->
            <div style="min-height:38px;">

              @if (
                form.get('password')?.touched &&
                form.get('password')?.errors?.['required']
              ) {
                <span
                  class="muted"
                  style="
                    color:var(--danger);
                    font-size:13px">
                  La contraseña es obligatoria.
                </span>
              }

              @if (
                form.get('password')?.touched &&
                form.get('password')?.errors?.['minlength']
              ) {
                <span
                  class="muted"
                  style="
                    color:var(--danger);
                    font-size:13px">
                  Debe contener mínimo 8 caracteres.
                </span>
              }

              @if (
                form.get('password')?.touched &&
                form.get('password')?.errors?.['passwordStrength']
              ) {
                <span
                  class="muted"
                  style="
                    color:var(--danger);
                    font-size:13px">
                  Debe incluir 1 mayúscula y 1 número.
                </span>
              }
            </div>
          </div> <!-- END PASSWORD -->
        </div> <!-- END INPUTS & ERRORS -->

        <!-- ACTIONS -->
        <div style="
          flex-shrink:0;
          padding-top:10px;
          border-top:1px solid var(--border);">

          <div class="row-between">

            <!-- CANCEL -->
            <button
              type="button"
              class="btn btn-ghost"
              (click)="cancel.emit()">
              Cancelar
            </button>

            <!-- SUBMIT -->
            <button
              type="submit"
              class="btn btn-primary"
              [disabled]="form.invalid || loading()">

              @if ( loading() ) {
                Guardando...
              } @else {

                @if ( mode === 'edit_password' ) {
                  Actualizar contraseña
                } @else {
                  Guardar usuario
                }
              }
            </button>
          </div>
        </div> <!-- END ACTIONS -->
      </form> <!-- END FORM -->
    </div> <!-- end card stack -->

  `,  
})

export class UserFormComponent implements OnInit {

  @Input()
  mode:
    'create_admin' |
    'create_cashier' |
    'edit_password'
    = 'create_admin';

  @Input() user: User | null = null;
  @Output() saved = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  private fb = inject( FormBuilder );

  form = this.fb.group({
    name: [
      '',
      [ Validators.required, Validators.minLength(2), Validators.maxLength( 100 )]
    ],
    email: [ '', [ Validators.required, Validators.email ]],
    password: [ '', [ Validators.required, Validators.minLength( 8 ), passwordStrength ]]
  });

  loading = signal( false );

  constructor(
    private userService: UserService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {

    if ( this.user ) {
      this.form.patchValue({
        name: this.user.name,
        email: this.user.email
      });
    }

  } /* end ngOnInit */

  submit(): void {

    if ( this.form.invalid ) {
      this.form.markAllAsTouched();
      return;
    }

    const { name, email, password } = this.form.value;

    this.loading.set( true );

    /* CREATE ADMIN */
    if ( this.mode === 'create_admin' ) {

      this.userService.create({

          name: name!,
          email: email!,
          password: password!,
          role: 'admin'
        })
        .subscribe({

          next: () => {

            this.toastService.userCreated( 'admin' );
            this.loading.set( false );
            this.saved.emit();
          },

          error: ( err ) => {            

            this.toastService.httpError(err);
            this.loading.set( false );
          }

        });

      return;

    }

    /* CREATE CASHIER */
    if ( this.mode === 'create_cashier' ) {

      this.userService
        .create({

          name: name!,
          email: email!,
          password: password!,
          role: 'cashier'
        })
        .subscribe({

          next: () => {

            this.toastService.userCreated( 'cashier');
            this.loading.set( false );
            this.saved.emit();
          },
          error: ( err ) => {

            this.toastService.httpError(err);
            this.loading.set( false );
          }

        });

      return;

    }

    /* UPDATE PASSWORD */
    if (
      this.mode === 'edit_password' &&
      this.user
    ) {

      this.userService
        .updatePassword(
          this.user._id,
          password!
        )
        .subscribe({

          next: () => {

            this.toastService.userPasswordUpdated(
              this.user?.role === 'admin' ? 'admin' : 'cashier'
            );

            this.loading.set( false );
            this.saved.emit();
          },

          error: ( err ) => {           

            this.toastService.httpError(err);
            this.loading.set( false );
          }
        });
    }
  } /* end submit */

} /* end UserformComponent */