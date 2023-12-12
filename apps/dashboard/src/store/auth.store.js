import { create } from 'zustand';
import Cookies from 'js-cookie';
import axios from 'axios';

export const useAuthStore = create((set) => ({
    user_data: null,

    authenticateUser: async(login_data) => {
        Cookies.set('login_data', JSON.stringify(login_data)); // Store in cookies

        await axios.postForm('http://127.0.0.1:8000/api/v1/auth/login', {
            username: login_data['email'],
            password: login_data['password']
        }).then(response => {
            // Handle success
            const { data, access_token} = response.data
            console.log('Data posted successfully:', access_token);
            console.log('Data posted successfully:', data);
          })
          .catch(error => {
            // Handle error
            console.error('Error posting data:', error);
          });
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
