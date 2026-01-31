/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: 'class', // Enable class-based dark mode
    theme: {
        extend: {
            colors: {
                // Light mode colors
                primary: {
                    50: '#eff6ff',
                    100: '#dbeafe',
                    200: '#bfdbfe',
                    300: '#93c5fd',
                    400: '#60a5fa',
                    500: '#3b82f6',
                    600: '#2563eb',
                    700: '#1d4ed8',
                    800: '#1e40af',
                    900: '#1e3a8a',
                },
                // Dark mode specific colors
                dark: {
                    bg: {
                        primary: '#0f172a',    // Main background
                        secondary: '#1e293b',  // Cards, modals
                        tertiary: '#334155',   // Hover states
                    },
                    text: {
                        primary: '#f1f5f9',
                        secondary: '#cbd5e1',
                        tertiary: '#94a3b8',
                    },
                    border: '#334155',
                },
                // Light mode specific
                light: {
                    bg: {
                        primary: '#ffffff',
                        secondary: '#f8fafc',
                        tertiary: '#f1f5f9',
                    },
                    text: {
                        primary: '#0f172a',
                        secondary: '#475569',
                        tertiary: '#64748b',
                    },
                    border: '#e2e8f0',
                }
            },
            // Smooth transitions
            transitionProperty: {
                'theme': 'background-color, border-color, color, fill, stroke',
            }
        },
    },
    plugins: [],
}