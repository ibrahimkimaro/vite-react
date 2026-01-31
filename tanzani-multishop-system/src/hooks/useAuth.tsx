import { useMutation, useQuery } from '@tanstack/react-query';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import api from '../lib/api';
import { useAuthStore } from '../store/authStore';
import type {
    LoginRequest,
    RegisterRequest,
    AuthResponse,
    GoogleAuthRequest,
    AppleAuthRequest,
    User,
} from "../types/auth.types";
import { useEffect } from 'react';

export const useAuth = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const redirectUrl = searchParams.get('redirect');
    const { shopId } = useParams<{ shopId: string }>();

    const { setAuth, logout: storeLogout, user: storeUser } = useAuthStore();

    // Profile query
    const useProfile = () => {
        return useQuery({
            queryKey: ['profile'],
            queryFn: async () => {
                const response = await api.get<User>('/api/auth/profile/');
                console.log("profile: ", response.data);
                return response.data;
            },
            enabled: !!localStorage.getItem('access_token'),
        });
    };

    // Login mutation
    const loginMutation = useMutation({
        mutationFn: async (data: LoginRequest) => {
            const response = await api.post<AuthResponse>('/api/auth/login/', data);
            return response.data;
        },
        onSuccess: (data) => {
            setAuth(data.user, data.tokens);
            switch (data.user.role) {
                case 'OWNER':
                    navigate(`/shopOwner/dashboard`);
                    break;
                case 'WORKER':
                    navigate('/worker/home');
                    break;

                case 'MANAGER':
                    navigate(`/manager/dashboard`)
                    break
                default:
                    navigate('/');
            }
        },
    });

    // Register mutation
    const registerMutation = useMutation({
        mutationFn: async (data: RegisterRequest) => {
            console.log("register data: ", data);
            const response = await api.post<AuthResponse>('/api/auth/register/', data);
            return response.data;
        },
        onSuccess: (data) => {
            setAuth(data.user, data.tokens);
            if (redirectUrl) {
                navigate(redirectUrl);
                return;
            }

            switch (data.user.role) {
                case 'OWNER':
                    navigate('/shopOwner/home');
                    break;

                case 'MANAGER':
                    navigate(`/manager/dashboard`)
                    break
                case 'WORKER':
                    navigate('/worker/home');
                    break;

                default:
                    navigate('/dashboard');
            }
        },

    });

    // Google OAuth mutation
    const googleAuthMutation = useMutation({
        mutationFn: async (data: GoogleAuthRequest) => {
            const response = await api.post<AuthResponse>('/api/auth/google/', data);
            return response.data;
        },
        onSuccess: (data) => {
            setAuth(data.user, data.tokens);
            if (data.user.role === 'OWNER') {
                navigate('/shopOwner/home');
            } else {
                navigate('/dashboard');
            }
        },
    });

    // Apple OAuth mutation
    const appleAuthMutation = useMutation({
        mutationFn: async (data: AppleAuthRequest) => {
            const response = await api.post<AuthResponse>('/auth/apple/', data);
            return response.data;
        },
        onSuccess: (data) => {
            setAuth(data.user, data.tokens);
            if (data.user.role === 'OWNER') {
                navigate('/shopOwner/home');
            } else {
                navigate('/dashboard');
            }
        },
    });

    // Logout
    const logout = async () => {
        try {
            const refreshToken = localStorage.getItem('refresh_token');
            await api.post('/api/auth/logout/', { refresh: refreshToken });
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            storeLogout();
            navigate('/login');
        }
    };


    // const membership = useQuery({
    //     queryKey: ['auth-data', shopId],
    //     queryFn: async () => {
    //         // const userResponse = await api.get('/api/shop/worker/');
    //         const user = storeUser;

    //         console.log("user from shop member: ", user);

    //         console.log("shopId: ", shopId);

    //         console.log('user', storeUser)


    //         let membership = null;

    //         if (shopId) {
    //             try {
    //                 const membershipResponse = await api.get(
    //                     `/api/shop-memberships/${shopId}/current/`
    //                 );
    //                 membership = membershipResponse.data;
    //                 console.log("member of the shop: ", membership);
    //             } catch (error) {
    //                 console.error('Error fetching membership:', error);
    //             }
    //         }

    //         return { user, membership };
    //     },
    //     enabled: !!localStorage.getItem('access_token'),
    // });


    return {
        login: loginMutation.mutate,
        register: registerMutation.mutate,
        googleAuth: googleAuthMutation.mutate,
        appleAuth: appleAuthMutation.mutate,
        useProfile,
        logout,
        user: storeUser,
        // membership: membership.data,
        // membershipLoading: membership.isLoading,
        // membershipError: membership.error,
        isLoading:
            loginMutation.isPending ||
            registerMutation.isPending ||
            googleAuthMutation.isPending ||
            appleAuthMutation.isPending,
        error:
            loginMutation.error ||
            registerMutation.error ||
            googleAuthMutation.error ||
            appleAuthMutation.error,
    };
};


