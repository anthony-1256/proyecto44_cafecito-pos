/* auth.interceptor.ts */
import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {

  const token = localStorage.getItem( 'pos_token');  

  if ( !token ) return next( req );

  const authReq = req.clone({
    setHeaders: {
      Authorization: `Bearer ${ token }`
    }
  });

  return next( authReq );

}; /* end authInterceptor */