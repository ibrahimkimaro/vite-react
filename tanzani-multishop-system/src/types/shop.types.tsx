// Extended types for shop membership and roles
export interface Shop {
    id: string;
    owner: string;
    owner_details?: OwnerDetails;
    name: string;
    description: string | null;
    logo_url: string | null;
    website: string | null;
    email: string;
    phone_number: string;
    status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
    address: string;
    city: string;
    country: string;
    postal_code: string | null;
    full_address: string;
    currency: string;
    tax_rate: number;
    notification_settings: Record<string, boolean>;
    preferences: Record<string, any>;
    timezone: string;
    is_verified_brela: boolean;
    is_verified_tra: boolean;
    is_fully_verified: boolean;
    active_subscription: any;
    created_at: string;
    updated_at: string;
}

export interface OwnerDetails {
    email: string;
    phone_number: string;
    full_name: string;
    role: 'OWNER';
    is_verified: boolean;
    profile_picture: string | null;
    created_at: string;
    last_login: string;
}

export interface UserDetails {
    id: string;
    email: string;
    phone_number: string;
    full_name: string;
    role: 'OWNER' | 'MANAGER' | 'WORKER';
    is_verified: boolean;
    profile_picture: string | null;
    created_at: string;
    last_login: string | null;
}

export interface ShopMembership {
    id: string;
    shop: Shop;
    user: string;
    user_details: UserDetails;
    role: 'OWNER' | 'MANAGER' | 'WORKER';
    is_active: boolean;
    joined_at: string;
}

// Stats interfaces for different roles
export interface OwnerStats {
    today_sales: number;
    today_revenue: number;
    today_profit: number;
    products_count: number;
    low_stock_items: number;
    pending_tasks: number;
    workers_count: number;
    managers_count: number;
    profit_margin: number;
    monthly_revenue: number;
    monthly_profit: number;
    pending_approvals: number;
}

export interface ManagerStats {
    today_sales: number;
    today_revenue: number;
    today_profit: number;
    products_count: number;
    low_stock_items: number;
    pending_tasks: number;
    workers_count: number;
    profit_margin: number;
}

export interface WorkerStats {
    today_sales: number;
    products_count: number;
    low_stock_items: number;
    pending_tasks: number;
}