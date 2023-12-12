"use client";
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuthStore } from '@/store/auth.store';

const ProtectedRoute = ({ children }) => {
    const router = useRouter();
    const isAuthenticated = useAuthStore(state => state.user_data);

    console.log(useAuthStore(state => state.user_data))


    useEffect(() => {
        if (!isAuthenticated) {
            // Redirect to login page
            router.push('/auth/login');
        }
    }, [isAuthenticated, router]);

    if (!isAuthenticated) {
        // Optionally, return a loader or null while redirecting
        return null;
      }
    
    return children;
};

export default ProtectedRoute;