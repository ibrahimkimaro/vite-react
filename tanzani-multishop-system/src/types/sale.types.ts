import type { Product } from "./product.types";

export type PaymentMethod = 'CASH' | 'MOBILE_MONEY' | 'LIPA_NUMBER' | 'CARD' | 'BANK_TRANSFER' | 'CREDIT';
export type SaleStatus = 'COMPLETED' | 'PENDING' | 'CANCELLED' | 'REFUNDED';
export type PaymentStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';

export interface Sale {
    id: string;
    shop: string;
    product: Product;
    quantity: number;
    total_amount: number | string;
    cost_amount: number | string;
    discount: number | string;
    payment_method: PaymentMethod;
    payment_status: PaymentStatus;
    payment_number: string | null;
    status: SaleStatus;
    created_by: string | any;
    accepted_by: string | any | null;
    product_snapshot: Record<string, any>;
    created_at: string;
    updated_at: string;
}

export interface CreateSaleData {
    product: string; // Product UUID
    quantity: number;
    total_amount: number;
    cost_amount: number;
    discount: number;
    payment_method: PaymentMethod;
    payment_status: PaymentStatus;
    payment_number?: string;
    status?: SaleStatus;
}
