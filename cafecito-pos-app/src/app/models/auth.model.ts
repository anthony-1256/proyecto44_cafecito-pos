/* auth.model.ts */
export interface User {
    _id: string;
    name: string;
    email: string;
    role: 'main_admin' | 'admin' | 'cashier';
    isActive: boolean;
    createdAt?: string;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface LoginResponse {
    user: User;
    token: string;
    refreshToken: string;
}

export interface RefreshResponse {
    accessToken: string;
}