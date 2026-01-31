// import React, { useState } from 'react';
// import Sidebar from './Sidebar';
// import TopNav from './TopNav';

// interface DashboardLayoutProps {
//     children: React.ReactNode;
//     hideSidebar?: boolean;
// }

// const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children, hideSidebar = false }) => {
//     const [sidebarOpen, setSidebarOpen] = useState(false);

//     return (
//         <div className="min-h-screen w-screen bg-gray-50 dark:bg-gray-950 flex transition-colors duration-200">
//             {/* Sidebar */}
//             {!hideSidebar && (
//                 <Sidebar
//                     isOpen={sidebarOpen}
//                     onClose={() => setSidebarOpen(false)}
//                 />
//             )}

//             {/* Main Content Wrapper */}
//             <div className="flex-1 flex flex-col min-w-0 transition-all duration-300">
//                 <TopNav
//                     onMenuClick={() => setSidebarOpen(true)}
//                     hideMenuButton={hideSidebar}
//                 />


//                 <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
//                     <div className=" mx-auto space-y-6">
//                         {children}
//                     </div>
//                 </main>
//             </div>
//         </div>
//     );
// };

// export default DashboardLayout;
import React, { useState } from 'react';
import TopNav from './TopNav';
import RoleBasedSidebar from './Sidebar';
import { useAuth } from '../../../hooks/useAuth';
import type { Shop, ShopMembership } from '../../../types/shop.types';

interface DashboardLayoutProps {
    children: React.ReactNode;
    hideSidebar?: boolean;
    membership?: ShopMembership | null;
    shop?: Shop;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({
    children,
    hideSidebar = false,
}) => {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const { user } = useAuth();
    const role = user?.role || 'WORKER';

    return (
        <div className="min-h-screen w-screen bg-gray-50 dark:bg-gray-950 flex overflow-hidden transition-colors duration-200">
            {/* Role-Based Sidebar - Hidden for Workers */}
            {!hideSidebar && user && user.role !== 'WORKER' && (
                <RoleBasedSidebar
                    isOpen={sidebarOpen}
                    onClose={() => setSidebarOpen(false)}
                    role={role as any}
                />
            )}

            {/* Main Content Wrapper */}
            <div className="flex-1 flex flex-col min-w-0 min-h-screen relative overflow-y-auto">
                <TopNav
                    onMenuClick={() => setSidebarOpen(true)}
                    hideMenuButton={hideSidebar || user?.role === 'WORKER'}
                />

                <main className="flex-1 sm:p-6 p-8">
                    <div className="max-w-[1600px] mx-auto space-y-6">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;