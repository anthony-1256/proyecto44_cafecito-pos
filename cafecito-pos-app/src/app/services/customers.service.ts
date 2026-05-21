/* customers.service.ts */
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environment/environment';
import { Customer, CustomersResponse } from '../models/customer.model';

@Injectable({
  providedIn: 'root',
})
export class CustomersService {

  private url = `${environment.apiUrl}/customers`;

  constructor(private http: HttpClient) {}

  getAll(
    query?: string,
    page: number = 1,
    limit: number = 10,
    sortField?: string | null,
    sortDirection?: 'asc' | 'desc'
  ): Observable<CustomersResponse> {
    let params = new HttpParams();

    if (query) params = params.set('q', query);

    params = params.set('page', page.toString()); /* <-- ajuste pc#0005 */
    params = params.set('limit', limit.toString()); /* <-- ajuste pc#0005 */

    if (sortField) {
      params = params.set('sortField', sortField); /* <-- ajuste pc#0005 */
    }

    if (sortDirection) {
      params = params.set('sortDirection', sortDirection); /* <-- ajuste pc#0005 */
    }

    return this.http.get<CustomersResponse>(this.url, { params });
  } /* end getAll */

  getById(id: string): Observable<Customer> {
    return this.http.get<Customer>(`${this.url}/${id}`);
  } /* end getById */

  create(customer: Pick<Customer, 'name' | 'phoneOrEmail'>): Observable<Customer> {
    return this.http.post<Customer>(this.url, customer);
  } /* end create */

  update ( id: string, customer: Partial< Pick<Customer, 'name' | 'phoneOrEmail'>> ): Observable<Customer> {
    return this.http.put<Customer>( `${this.url}/${ id }`, customer );
  } /* end update */

  delete( id: string ): Observable<{ message: string; id: string }> {
    return this.http.delete<{ message: string; id: string }>( `${ this.url }/${ id }` );
  } /* end delete */

  getGeneral(): Observable< Customer > {
    return this.http.get< Customer >( `${ this.url }/general` );
  } /* end getGeneral */

  getDiscount( purchasesCount: number ): number {
    if ( purchasesCount >= 8 ) return 15;
    if ( purchasesCount >= 4 ) return 10;
    if ( purchasesCount >= 1 ) return 5;
    return 0;  
  } /* end getDiscount */

  isProtectedGeneralCustomer(
    customer: Customer | null | undefined
  ): boolean {    
    return customer?.isGeneral === true;
  } /* wnd isProtectedGeneralcustomer */
  
} /* end CustomersService */