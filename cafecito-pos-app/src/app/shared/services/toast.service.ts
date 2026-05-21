/* toast.service.ts */
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface Toast {
  id: number,
  message: string;
  type: ToastType;
}

@Injectable({
  providedIn: 'root',
})
export class ToastService {
    
  toastSubject = new BehaviorSubject<Toast[]>([]);
  public toast$ = this.toastSubject.asObservable();

  addToast( message: string, type: ToastType, duration = 4000 ) {
    const current = this.toastSubject.value;

    const id = Date.now();

    const newToast: Toast = {
      id,
      message,
      type
    };
    
    this.toastSubject.next([ ...current, newToast ]);

    setTimeout(() => {
      this.removeToast(id);
    }, duration);
  } /* end addToast */

  removeToast( id: number ) {
    const current = this.toastSubject.value;
    this.toastSubject.next( current.filter( t => t.id !== id ));
  } /* end removeToast */

  /* ***** CLIENTES ***** */

  customerCreated() {
    this.addToast(
      'Cliente creado correctamente',
      'success'
    );
  } /* end customerCreated */

  customerUpdated() {
    this.addToast(
      'Cliente actualizado correctamente',
      'info'
    );
  } /* end customerUpdated */

  customerDeleted() {
    this.addToast(
      'Cliente eliminado correctamente',
      'warning'
    );
  } /* end customerDeleted */

  /* ***** PRODUCTOS ***** */

  productCreated() {
    this.addToast(
      'Producto creado correctamente',
      'success'
    );
  } /* end productCreated */

  productUpdated() {
    this.addToast(
      'Producto actualizado correctamente',
      'info'
    );
  } /* end productUpdated */

  toggleDeactivatedProduct() {
    this.addToast(
      'Producto desactivado correctamente',
      'warning'
    );
  } /* end toggleDeactivatedProduct */

  toggleActivatedProduct() {
    this.addToast(
      'Producto activado correctamente',
      'success'
    );
  } /* end toggleActivatedProduct */

  productDeleted() {
    this.addToast(
      'Producto eliminado correctamente',
      'warning'
    );
  } /* end productDeleted */

  /* ***** CARRITO ***** */

  productAddedToCart( productName: string ) {
    this.addToast(
      `✅ "${ productName }" agregado al carrito`,
      'success'
    );
  } /* end productAddedToCart */

  cartUpdated(
    productName: string,
    quantity: number
  ) { /* <-- ajuste pc#0000n -->*/

    this.addToast(
      `ℹ️ "${ productName }": ${ quantity } unidad${ quantity === 1 ? '' : 'es' }`,
      'info'
    );

  } /* end cartUpdated */

  cartItemRemoved(
    productName: string
  ) { /* <-- ajuste pc#0000n -->*/

    this.addToast(
      `⚠️ "${ productName }" eliminado del carrito`,
      'warning'
    );

  } /* end cartItemRemoved */

  cartCleared() {
    this.addToast(
      'Carrito vaciado correctamente',
      'warning'
    );
  } /* end cartCleared */

  /* ***** VENTAS ***** */

  saleCompleted() {
    this.addToast(
      'Venta completada correctamente',
      'success'
    );
  } /* end saleCompleted */

  saleCanceled() {
    this.addToast(
      'Venta cancelada correctamente',
      'warning'
    );
  } /* end saleCanceled */

  /* ***** ERRORES ***** */

  error( message?: string ) {

    const msg = message || 'Ocurrió un error inesperado';

    this.addToast(
      msg,
      'error'
    );

  } /* end error */

  httpError( err: unknown ) {

    let message = 'Error en la comunicación con el servidor';

    if ( typeof err === 'object' && err !== null ) {

      const e = err as {
        error?: {
          error?: string;
          details?: { message?: string }[];
        };
      };

      if ( e.error?.details?.length ) {

        message = e.error.details[0].message || message;

      } else if ( e.error?.error ) {

        message = e.error.error;

      }

    }

    this.addToast(
      message,
      'error'
    );

  } /* end httpError */

  /* ***** USUARIOS ***** */

  userCreated(role: 'admin' | 'cashier') {
    this.addToast(
      `${ role === 'admin' ? 'Administrador' : 'Cajero' } creado correctamente`,
      'success'
    );
  } /* end userCreated */

  userUpdated(role: 'admin' | 'cashier') {
    this.addToast(
      `${ role === 'admin' ? 'Administrador' : 'Cajero' } actualizado correctamente`,
      'info'
    );
  } /* end userUpdated */

  userDeleted(role: 'admin' | 'cashier') {
    this.addToast(
      `${ role === 'admin' ? 'Administrador' : 'Cajero' } eliminado correctamente`,
      'warning'
    );
  } /* end userDeleted */

  userStatusToggled(role: 'admin' | 'cashier') {
    this.addToast(
      `${ role === 'admin' ? 'Administrador' : 'Cajero' } actualizado correctamente`,
      'info'
    );
  } /* end userStatusToggled */

  userPasswordUpdated(role: 'admin' | 'cashier') {
    this.addToast(
      `${ role === 'admin' ? 'Administrador' : 'Cajero' } contraseña actualizada`,
      'info'
    );
  } /* end userPasswordUpdated */

  userActivated(role: 'admin' | 'cashier') {
    this.addToast(
      `${ role === 'admin' ? 'Administrador' : 'Cajero' } activado correctamente`,
      'success'
    );
  } /* end userActivated */

  userDeactivated(role: 'admin' | 'cashier') {
    this.addToast(
      `${ role === 'admin' ? 'Administrador' : 'Cajero' } desactivado correctamente`,
      'warning'
    );
  } /* end userDeactivated */

  /* ***** USUARIOS - DEFENSIVOS ***** */

  unauthorizedUserEdit() {
    this.addToast(
      'No puedes editar este usuario',
      'warning'
    );
  } /* end unauthorizedUserEdit */

  unauthorizedUserDelete() {
    this.addToast(
      'No puedes eliminar este usuario',
      'warning'
    );
  } /* end unauthorizedUserDelete */

  unauthorizedUserToggle() {
    this.addToast(
      'No puedes modificar este usuario',
      'warning'
    );
  } /* end unauthorizedUserToggle */

  protectedUserActionBlocked() {
    this.addToast(
      'No puedes modificar el usuario principal del sistema',
      'warning'
    );
  } /* end protectedUserActionBlocked */

  /* ***** CLIENTES - DEFENSIVOS ***** */
  
  protectedGeneralCustomerActionBlocked() {
    this.addToast(
      'No puedes modificar el cliente general del sistema',
      'warning'
    );
  } /* end protectedGeneralCustomerActionBlocked */

} /* end toastService */