export interface User {
    id: string;
    email: string | null;
    phone_number: string | null;
    full_name: string;
    role: 'OWNER' | 'MANAGER' | 'WORKER';
    is_verified: boolean;
    profile_picture: string | null;
    created_at: string;
    last_login: string | null;
}

export interface AuthTokens {
    access: string;
    refresh: string;
    access_expires?: string;
    refresh_expires?: string;
}

export interface LoginRequest {
    username: string;  // email or phone
    password: string;
    tenant_id?: string;
}

export interface RegisterRequest {
    email?: string;
    phone_number?: string;
    full_name: string;
    password: string;
    password_confirm: string;
    role?: 'OWNER' | 'MANAGER' | 'WORKER';
}

export interface AuthResponse {
    message: string;
    user: User;
    tokens: AuthTokens;
}

export interface GoogleAuthRequest {
    credential: string;  // JWT from Google
    role?: 'OWNER' | 'MANAGER' | 'WORKER';
    phone_number?: string;
    tenant_id?: string;
}

export interface AppleAuthRequest {
    id_token: string;
    role?: 'OWNER' | 'MANAGER' | 'WORKER';
    phone_number?: string;
    tenant_id?: string;
}