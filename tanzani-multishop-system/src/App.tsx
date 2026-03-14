import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/auth/ProtectedRoute';
import RoleBasedRedirect from './components/auth/RoleBasedRedirect.tsx';
import WorkerDashboard from './pages/worker/Myshop/ShopdashbordWorker.tsx';
import WorkerHomePage from './pages/worker/WorkerHomePage.tsx';
import JoinInvitation from './pages/JoinInvitation.tsx';
import LandingPage from './pages/LandingPage.tsx';
import Login from './pages/Login.tsx';
import Register from './pages/Register.tsx';
import UnauthorizedPage from './pages/unauthorized.tsx';
import ShopDashboard from './pages/shopOwner/shops/shopDashbord.tsx';
import ShopOwnerHomePage from './pages/shopOwner/HomePage.tsx';
import ManagerInvite from './pages/manager/ManagerInvite.tsx';
import ManagerShopDashboard from './pages/manager/managerShopDashboard.tsx';
import ManagerHomePage from './pages/manager/HomepageManager.tsx';
import ManageTeam from './pages/manager/ManageTeam.tsx';
import ProductsManagement from './pages/manager/ProductsManagement';
import Subscription from './pages/shopOwner/shops/Subscription';
import UserSettings from './pages/UserSettings.tsx';
import AppSettings from './pages/AppSettings.tsx';
import ShopSettings from './pages/shopOwner/shops/ShopSettings';
import WorkerInventoryManagement from './pages/worker/Myshop/InventoroyProducts.tsx';
import ManageSales from './pages/worker/Myshop/ManageSales.tsx';
import SalesManagement from './pages/manager/SalesManagement.tsx';
import NotificationToast from './components/NotificationToast.tsx';
import NotificationPanel from './components/NotificationPanel.tsx';
import MessageChat from './pages/messageChat.tsx';
import ChatPage from './pages/chatPage.tsx';
import CreateShop from './pages/shopOwner/CreateShop.tsx';

function AppRoutes() {
  return (
    <>
      <Routes>


        <Route path="/" element={<LandingPage />} />  {/* Landing page */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/join/:token" element={<JoinInvitation />} />



        {/* Role-Based Dashboard Redirect */}
        <Route path="/shop/:shopId/dashboard" element={<RoleBasedRedirect />} />

        {/* OWNER ROUTES */}==

        <Route path='/create-shop' element={<CreateShop />} ></Route>
        <Route
          path="/shopOwner/*"
          element={<ProtectedRoute allowedRoles={['OWNER']} />}
        >
          <Route path="dashboard" element={<ShopOwnerHomePage />} />
          <Route
            path="shop/:shopId/dashboard"
            element={
              <ShopDashboard />
            }
          />

          <Route path="shop/:shopId/products" element={<ProductsManagement />} />
          <Route path="shop/:shopId/users" element={<ManageTeam />} />
          <Route path="shop/:shopId/invite" element={<ManagerInvite />} />
          <Route path="shop/:shopId/subscription" element={<Subscription />} />
          <Route path="shop/:shopId/settings" element={<ShopSettings />} />
          <Route path="settings/user" element={<UserSettings />} />
          <Route path="settings/app" element={<AppSettings />} />
          <Route path="shop/:shopId/sales" element={<SalesManagement />} />
          <Route path="shop/:shopId/chat/:chatroomId?" element={<ChatPage />} />
          {/* <Route path="shop/:shopId/chat/:chatroomId?" element={<MessageChat />} /> */}
          {/* <Route path="products" element={<OwnerProducts />} /> */}
          {/* <Route path="ledger" element={<OwnerLedger />} /> */}
          {/* <Route path="users" element={<OwnerUsers />} /> */}
          {/* <Route path="reports" element={<OwnerReports />} /> */}
          {/* <Route path="billing" element={<OwnerBilling />} /> OWNER ONLY */}
          {/* <Route path="settings" element={<OwnerSettings />} /> */}
        </Route>

        {/* MANAGER ROUTES */}
        <Route
          path="/manager/*"
          element={<ProtectedRoute allowedRoles={['MANAGER']} />}
        >
          <Route path="dashboard" element={<ManagerHomePage />} />
          <Route path="shop/:shopId/dashboard" element={<ManagerShopDashboard />} />
          <Route path="shop/:shopId/sales" element={<SalesManagement />} />
          <Route path="shop/:shopId/products" element={<ProductsManagement />} />
          <Route path="shop/:shopId/team" element={<ManageTeam />} />
          {/* <Route path="ledger" element={<ManagerLedger />} /> */}
          {/* <Route path="team" element={<ManagerTeam />} /> */}
          <Route path="shop/:shopId/invite" element={<ManagerInvite />} />
          {/* <Route path="reports" element={<ManagerReports />} /> */}
          {/* NO BILLING - Manager blocked */}
          <Route path="billing" element={<Navigate to="/unauthorized" replace />} />
          <Route path="shop/:shopId/settings" element={<ShopSettings />} />
          <Route path="settings/user" element={<UserSettings />} />
          <Route path="settings/app" element={<AppSettings />} />
          <Route path="shop/:shopId/chat/:chatroomId?" element={<ChatPage />} />
          {/* <Route path="shop/:shopId/chat/:chatroomId?" element={<MessageChat />} /> */}
          {/* <Route path="/notifications" element={<NotificationPanel isOpen={false} onClose={function (): void {
            throw new Error('Function not implemented.');
          }} />} /> */}

        </Route>

        <Route
          path="/worker/*"
          element={<ProtectedRoute allowedRoles={['WORKER']} />}
        >
          <Route path="home" element={<WorkerHomePage />} />
          <Route path="shop/:shopId/dashboard" element={<WorkerDashboard />} />
          <Route path="shop/:shopId/products" element={<WorkerInventoryManagement />} />
          <Route path="shop/:shopId/sales" element={<ManageSales />} />
          <Route path="shop/:shopId/settings" element={<ShopSettings />} />
          <Route path="settings/user" element={<UserSettings />} />
          <Route path="settings/app" element={<AppSettings />} />
          <Route path="shop/:shopId/chat/:chatroomId?" element={<ChatPage />} />
          {/* <Route path="shop/:shopId/chat/:chatroomId?" element={<MessageChat />} /> */}

        </Route>

        <Route path="/worker/dashboard" element={<Navigate to="/worker/home" replace />} />
        {/* Shop Owner Multi-Shop Home */}
        <Route
          path="/shopOwner/home"
          element={<ProtectedRoute allowedRoles={['OWNER']} />}
        >
          {/* <Route index element={<ShopSelector />} /> */}
        </Route>

        {/* Error Pages */}
        <Route path="/unauthorized" element={<UnauthorizedPage />} />
      </Routes>
      <NotificationToast />
    </>
  );
}


export default AppRoutes;