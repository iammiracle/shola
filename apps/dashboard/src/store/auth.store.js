import { create } from 'zustand';
import Cookies from 'js-cookie';
import axios from 'axios';

export const useAuthStore = create((set) => ({
    user_data: null,
    token: null, 
    refresh_token: null,

    authenticateUser: async(login_data) => {
        // Cookies.set('login_data', JSON.stringify(login_data)); // Store in cookies

        await axios.postForm('http://127.0.0.1:8000/api/v1/auth/login', {
            username: login_data['email'],
            password: login_data['password']
        }).then(response => {
            // Handle success
            const { data, refresh_token} = response.data.data
            const { access_token } = response.data 
            console.log('Data posted successfully:', access_token);
            console.log('Data posted successfully:', refresh_token);
            console.log('Data posted successfully:', data);
            set((state) => {
                return  { user_data: data, refresh_token, access_token }
            });
        }).catch(error => {
            // Handle error
            console.error('Error posting data:', error);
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
