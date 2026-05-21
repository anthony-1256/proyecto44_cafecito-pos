/* product.service.ts */
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environment/environment';
import { Product, ProductsResponse } from '../models/product.model';

@Injectable({
  providedIn: 'root',
})
export class ProductsService {

  private url = `${ environment.apiUrl }/products`;

  constructor( private http: HttpClient ) {}

  getAll(

    query?: string,
    page: number = 1,
    limit: number = 10,
    sortField?: string | null,
    sortDirection?: 'asc' | 'desc',
    activeOnly?: boolean

  ): Observable< ProductsResponse > {
    let params = new HttpParams();

    if ( query ) params = params.set( 'q', query );
    if ( activeOnly ) params = params.set( 'activeOnly', 'true' );

    params = params.set('page', page.toString());
    params = params.set('limit', limit.toString());

    if (sortField) {
      params = params.set( 'sortField', sortField );
    }

    if (sortDirection) {
      params = params.set( 'sortDirection', sortDirection);
    }

    return this.http.get< ProductsResponse >( this.url, { params })
  } /* end getAll */

  create( product: Omit< Product, 'id' >): Observable< Product > {
    return this.http.post< Product >( this.url, product );
  } /* end create */

  update( id: string, product: Partial<Omit< Product, 'id' >>): Observable< Product > {
    return this.http.put< Product >( `${ this.url }/${ id }`, product );
  } /* end update */

  delete( id :string ): Observable<{ message: string, id: string }> {
    return this.http.delete<{ message: string, id: string }>( `${ this.url }/${ id }` );
  } /* end delete */

  toggleActive( id: string ): Observable< Product > {
    return this.http.patch< Product >( `${ this.url }/${ id }/toggle`, {} );
  } /* end toggleActive */

}