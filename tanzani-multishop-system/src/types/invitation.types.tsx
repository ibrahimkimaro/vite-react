export interface Invitation {
    id: string;
    shop: string;
    shop_name: string;
    invited_by: string;
    invited_by_name: string;
    email: string | null;
    phone_number: string | null;
    invite_type: 'DIRECT' | 'LINK';
    role: 'OWNER' | 'MANAGER' | 'CASHIER' | 'WORKER';
    token: string;
    max_uses: number;
    used_count: number;
    status: 'pending' | 'accepted' | 'expired' | 'revoked';
    accepted_by: string | null;
    accepted_by_name: string | null;
    accepted_at: string | null;
    expires_at: string;
    created_at: string;
    invite_url: string;
    is_usable: boolean;
    whatsapp_url: string;
}

export interface CreateInvitationRequest {
    invite_type: 'DIRECT' | 'LINK';
    email?: string;
    phone_number?: string;
    role: 'MANAGER' | 'CASHIER' | 'WORKER';
    max_uses?: number;
    expires_at: string;
}

export interface InviteUsage {
    id: string;
    user: string;
    user_name: string;
    user_email: string;
    ip_address: string | null;
    user_agent: string;
    used_at: string;
}