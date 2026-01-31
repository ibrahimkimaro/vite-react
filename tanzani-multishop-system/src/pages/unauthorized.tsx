import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { Shield } from "lucide-react";

// pages/Unauthorized.tsx
const UnauthorizedPage = () => {
    const navigate = useNavigate();
    const { membership } = useAuth();

    return (
        <div className="min-h-screen w-screen flex items-center justify-center">
            <div className="text-center">
                <Shield className="w-20 h-20 text-red-500 mx-auto mb-4" />
                <h1 className="text-3xl font-bold  mb-2">
                    Access Denied
                </h1>
                <p className="text-gray-600 mb-6">
                    You don't have permission to access this resource.
                </p>
                <p className="text-sm text-gray-500 mb-8">
                    Your role: <span className="font-semibold">{membership?.user?.role}</span>
                </p>
                <button
                    onClick={() => navigate(-1)}
                    className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                    Go Back
                </button>
            </div>
        </div>
    );
};



export default UnauthorizedPage;