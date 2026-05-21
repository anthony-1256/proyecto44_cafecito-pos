/* login.component.ts */
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [ CommonModule, ReactiveFormsModule ],
    template: `

        <div style="
            min-height: 100vh;
            padding: 10px;
            box-sizing: border-box;
            display: flex;
            align-items: center;
            justify-content: center;
            background: var(--bg, #f5f5f5);">

            <div style="
                background: var(--card-bg);
                border-radius: 12px;
                padding: 5px 10px;
                width: 100%;
                max-width: 500px;
                box-shadow: 0 8px 32px rgba(0,0,0,0.12);
                text-align: center;">

                <!-- LOGO / TÍTULO -->
                <div style="margin-bottom: 5px; padding: 5px 10px;
                    background-color: burlywood; border-radius: 12px;">

                    <div style="font-size: 34px; margin-bottom: 5px;">☕</div>
                    <h1 style="margin: 0; font-size: 25px; color: var(--text-muted)">Cafecito POS</h1>

                    <p class="muted"
                        style="color: var(--text-muted); margin: 1px 0;
                        font-size: 15px;">Inicia sesión para continuar</p>

                </div>

                <!-- FORMULARIO -->
                <form [formGroup]="form" (ngSubmit)="onSubmit()"
                    class="stack" novalidate
                    style="background-color: peachpuff; border-radius: 12px;">

                    <!-- EMAIL -->
                    <div style="margin: 10px;">

                        <div style="display: flex; justify-content: space-around; align-items: center; gap: 10px;">                        
                            <label class="muted"
                                style="font-size: 13px; color: var(--text-muted); font-weight: 600; width: 120px; text-align: right;">
                                Correo electrónico:
                            </label>
                            <input
                                class="input"
                                style="flex: 1;"
                                type="email"
                                formControlName="email"
                                placeholder="correo@ejemplo.com"
                                autocomplete="email" />
                        </div>

                        <div style="min-height: 10px; display: flex; justify-content: center; margin-top: 2px;">
                            @if ( form.get('email')?.touched && form.get('email')?.errors?.['required'] ) {                        
                                <span style="color: var(--danger); font-size: 12px;">
                                    El correo es obligatorio.
                                </span>
                            }
                            @if ( form.get('email')?.touched && form.get('email')?.errors?.['email'] ) {
                                <span style="color: var(--danger); font-size: 12px;">
                                    Formato de correo inválido.
                                </span>
                            }
                        </div>
                    </div> <!-- END EMAIL -->

                    <!-- PASSWORD -->
                    <div style="margin: 10px;">

                        <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px;">                        
                            <label class="muted" style="font-size: 13px; color: var(--text-muted);
                                font-weight: 600; width: 120px; text-align: right;">
                                Contraseña:
                            </label>

                            <input
                                class="input"
                                style="flex: 1"
                                type="password"
                                formControlName="password"
                                placeholder="••••••"
                                autocomplete="current-password" />
                        </div>
                        
                        <div style="min-height: 10px; display: flex; justify-content: center; margin-top: 2px;">
                            @if ( form.get('password')?.touched && form.get('password')?.errors?.['required'] ) {
                            <span style="color: var(--danger); font-size: 12px;">
                                La contraseña es obligatoria.
                            </span>
                            }
                            @if ( form.get('password')?.touched && form.get('password')?.errors?.['minlength'] ) {
                            <span style="color: var(--danger); font-size: 12px;">
                                Mínimo 8 caracteres.
                            </span>
                            }
                        </div>                    

                    </div> <!-- END PASSWORD -->

                    <!-- BOTÓN -->
                    <div style="display: flex; justify-content: center; margin: 10px;">
                        <button
                        type="submit"
                        class="btn btn-primary"
                        style="width: 50%; padding: 6px 10px;"
                        [disabled]="form.invalid || loading">
                        {{ loading ? 'Iniciando sesión…' : 'Iniciar sesión' }}
                    </button>
                    
                    </div> <!-- END BOTÓN -->

                    <!-- ERROR GENERAL -->
                    <div style="
                        display: flex; justify-content: center;
                        margin: 5px;
                        min-height: 24px;
                        align-items: center;">
                        
                        <div class="alert alert-error"
                            style="color: var(--danger);
                            font-size: 13px;
                            width: 50%;
                            padding: 5px 10px;
                            text-align: center;
                            visibility: {{ errorMessage ? 'visible' : 'hidden' }};">
                            {{ errorMessage || 'placeholder' }}
                        </div>                    
                    </div> <!-- END ERROR GENERAL -->
                
                </form> <!-- END FORMULARIO -->

            </div>
            
        </div>

    `,
})
export class LoginComponent {
    
    loading = false;
    errorMessage = '';
    form: ReturnType< FormBuilder[ 'group' ]>; 
    
    constructor(
        private fb: FormBuilder,
        private authService: AuthService,
        private router: Router
    ) {
        this.form = this.fb.group({
            email: [ '', [ Validators.required, Validators.email ]],
            password: [ '', [ Validators.required, Validators.minLength(8) ]],
        });        
    }

    onSubmit(): void {
        if ( this.form.invalid ) {
        this.form.markAllAsTouched();
        return;
    }

    this.loading = true;
    this.errorMessage = '';

    const { email, password } = this.form.value;

    this.authService.login({
        email: email!.trim(),
        password: password!.trim()
        }).subscribe({
        next: ( res ) => {
            this.loading = false;
            const role = res.user.role;
            if ( role === 'admin' ) {
            this.router.navigate([ '/' ]);
            } else {
            this.router.navigate([ '/sales' ]);
            }
        },
        error: ( err ) => {
            this.loading = false;
            this.errorMessage = err.error?.error || 'Credenciales incorrectas. Intenta de nuevo.';
        }
    });
  } /* end onSubmit */

} /* end LoginComponent */