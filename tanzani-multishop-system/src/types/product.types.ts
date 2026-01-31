export interface Product {
    id: string;
    shop: string;
    name: string;
    sku: string;
    price: number | string;
    stock: number;
    cost_price: number | string;
    min_stock_level: number;
    description: string | null;
    extra_attributes: Record<string, any>;
    is_active: boolean;
}

export interface CreateProductData {
    name: string;
    sku: string;
    price: number;
    stock: number;
    cost_price: number;
    min_stock_level: number;
    description?: string;
    extra_attributes?: Record<string, any>;
    is_active?: boolean;
}

export interface UpdateProductData extends Partial<CreateProductData> { }
