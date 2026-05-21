/* product.model.ts */
export interface Product {
    id: string;
    name: string;
    price: number;
    stock: number;
    isActive?: boolean;
    createdAt?: string;
    updatedAt?: string; 
}

export interface ProductsResponse {
    data: Product[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}