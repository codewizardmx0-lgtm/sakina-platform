import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.jsx',
    ],

    theme: {
        extend: {
            fontFamily: {
                sans: ['Tajawal', 'IBM Plex Sans Arabic', ...defaultTheme.fontFamily.sans],
                display: ['IBM Plex Sans Arabic', 'Tajawal', ...defaultTheme.fontFamily.sans],
            },
            colors: {
                sakina: {
                    50: '#F2F7F5',
                    100: '#E2EFEA',
                    200: '#C5DFD5',
                    300: '#9CC7B8',
                    400: '#6FA996',
                    500: '#2A9D8F',
                    600: '#1D6F63',
                    700: '#1B4D3E',
                    800: '#153D31',
                    900: '#0E2B22',
                },
                lavender: {
                    50: '#F6F3FA',
                    100: '#EBE4F4',
                    200: '#D6C9E9',
                    300: '#B8A2D6',
                    400: '#987DC1',
                    500: '#7C63A6',
                    600: '#654D8E',
                    700: '#4F3A73',
                    800: '#3B2B57',
                    900: '#281C3D',
                },
                cream: {
                    50: '#FAF8F5',
                    100: '#F3EFEA',
                    200: '#E6DFD3',
                    300: '#D8CEBE',
                },
            },
            boxShadow: {
                soft: '0 10px 35px -10px rgba(27, 77, 62, 0.08), 0 4px 15px -5px rgba(101, 77, 142, 0.06)',
                glass: '0 18px 45px -15px rgba(27, 77, 62, 0.14)',
            },
        },
    },

    plugins: [forms],
};
