import { create } from 'zustand';
import Cookies from 'js-cookie';

export const useAuthStore = create((set) => ({
    user_data: null,

    authenticateUser: (login_data) => {
        Cookies.set('login_data', JSON.stringify(login_data)); // Store in cookies
        set((state) => {
            return  { user_data: login_data }
        });
    },

    registerUser: (user_data) => {
        set((state) => {
            return  { user_data: user_data }
        });
    },

    logoutUser: (user_data) => {
        set((state) => {
            return  { user_data: null }
        });
    },
}))
