// Subscription and Plan Type Definitions


export type MobileMoneyProvider = 'MPESA' | 'TIGOPESA' | 'AIRTELMONEY' | 'HALOPESA';

export interface PaymentMethod {
    id: string;
    provider: MobileMoneyProvider;
    provider_display: string;
    phone_number: string;
    account_name: string;
    country: string;
    currency: string;
    is_default: boolean;
    status: string;
    created_at: string;
}


export interface Subscription {
    id: string;
    shop: string;
    plan: string;
    plan_details: Plan;
    status: string;
    start_date: string;
    end_date: string;
    trial_start: string | null;
    trial_end: string | null;
    billing_cycle: string;
    amount: number;
    currency: string;
    auto_renew: boolean;
    next_billing_date: string | null;
    max_users: number;
    max_products: number;
    max_shops: number;
    max_monthly_sales: number;
    is_in_trial: boolean;
    is_active_or_trial: boolean;
    created_at: string;
}


export interface Plan {
    id: string;
    name: string;
    description: string;
    price: number;
    currency?: string;
    billing_cycle: 'monthly' | 'yearly';
    max_users: number;
    max_products: number;
    max_shops: number;
    max_monthly_sales: number;
}

export interface ActiveSubscription {
    id: string;
    plan: string;
    plan_details: {
        name: string;
        price: number;
        currency: string;
        billing_cycle: 'monthly' | 'yearly';
    };
    status: 'trial' | 'active' | 'past_due' | 'suspended' | 'canceled' | 'expired';
    start_date: string;
    end_date: string;
    trial_start?: string;
    trial_end?: string;
    billing_cycle: 'monthly' | 'yearly';
    amount: number;
    currency: string;
    auto_renew: boolean;
    next_billing_date: string;
    max_users: number;
    max_products: number;
    max_shops: number;
    max_monthly_sales: number;
    is_in_trial: boolean;
    is_active_or_trial: boolean;
    created_at: string;
}

export interface ShopWithSubscription {
    id: string;
    name: string;
    description?: string;
    logo_url?: string;
    email?: string;
    phone_number?: string;
    address?: string;
    city?: string;
    country?: string;
    postal_code?: string;
    status?: string;
    active_subscription: ActiveSubscription;
}
