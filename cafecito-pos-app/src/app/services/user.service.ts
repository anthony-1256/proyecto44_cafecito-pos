/* user.service.ts */
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environment/environment';
import { User } from '../models/auth.model';

export interface UsersResponse {
    success: boolean;
    data: User[];
    total: number;
    page: number;
    totalPages: number;
}

@Injectable({
    providedIn: 'root',
})
export class UserService {

    private url = `${ environment.apiUrl }/users`;

    constructor(
        private http: HttpClient
    ) {}

    getAll(
        search?: string,
        page: number = 1,
        limit: number = 10,
        sortField?: string | null,
        sortDirection?: 'asc' | 'desc',
        role?: string | null
    ): Observable<UsersResponse> {

        let params = new HttpParams();

        if ( search ) {
            params = params.set( 'search', search );
        }

        if ( role ) {
            params = params.set( 'role', role );
        }

        params = params.set( 'page', page.toString() );

        params = params.set( 'limit', limit.toString() );

        if ( sortField ) {
            params = params.set( 'sortField', sortField );
        }

        if ( sortDirection ) {
            params = params.set(
                'sortDirection',
                sortDirection
            );
        }

        return this.http.get<UsersResponse>(
            this.url,
            { params }
        );
    } /* end getAll */

    create(
        user: {
            name: string;
            email: string;
            password: string;
            role: 'main_admin' | 'admin' | 'cashier';
        }
    ): Observable<{
        success: boolean;
        data: User;
    }> {
        return this.http.post<{
            success: boolean;
            data: User;
        }>(
            this.url,
            user
        );
    } /* end create */

    update(
        _id: string,
        user: Partial<{
            name: string;
            email: string;
            password: string;
            role: 'main_admin' | 'admin' | 'cashier';
        }>
    ): Observable<{
        success: boolean;
        data: User;
    }> {
        return this.http.put<{
            success: boolean;
            data: User;
        }>(
            `${ this.url }/${ _id }`,
            user
        );
    } /* end update */

    delete(
        _id: string
    ): Observable<{
        success: boolean;
        message: string;
    }> {
        return this.http.delete<{
            success: boolean;
            message: string;
        }>(
            `${ this.url }/${ _id }`
        );
    } /* end delete */

    toggleStatus(
        id: string
    ): Observable<{
        success: boolean;
        data: {
            id: string;
            isActive: boolean;
        };
    }> {
        return this.http.patch<{
            success: boolean;
            data: {
                id: string;
                isActive: boolean;
            };
        }>(
            `${ this.url }/${ id }/toggle`,
            {}
        );
    } /* end toggleStatus */

    updatePassword(
        id: string,
        password: string
    ): Observable<{
        success: boolean;
        message: string;
    }> {

        return this.http.patch<{
            success: boolean;
            message: string;
        }>(
            `${ this.url }/${ id }/password`,
            { password }
        );

    } /* end updatePassword */

    isProtectedMainAdmin(
        user: User | null | undefined
    ): boolean {

        if ( !user ) {
            return false;
        }

        return user.role === 'main_admin';

    } /* end isProtectedMainAdmin */

    canEditProtectedMainAdmin(
        currentUser: User | null,
        targetUser: User | null | undefined
    ): boolean {

        if (
            !currentUser ||
            !targetUser
        ) {
            return false;
        }

        return (
            this.isProtectedMainAdmin( targetUser ) &&
            currentUser._id === targetUser._id
        );

    } /* end canEditProtectedMainAdmin */

} /* end UserService */