import { Store } from 'lucide-react';
import React from 'react'

function LoadingScreen() {
    return (
        <div className="min-h-screen w-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
            <div className="text-center">
                <div className="relative w-20 h-20 mx-auto mb-6">
                    <div className="absolute inset-0 border-4 border-blue-600/20 rounded-full" />
                    <div className="absolute inset-0 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                    <Store className="absolute inset-0 m-auto w-8 h-8 text-blue-600" />
                </div>
                <p className="text-gray-600 dark:text-gray-400 font-medium animate-pulse">Loading your business empire...</p>
            </div>
        </div>
    );
}

export default LoadingScreen