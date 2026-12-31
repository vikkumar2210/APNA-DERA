import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import { NotificationsProvider } from './context/NotificationsContext';
import { LocationProvider } from './context/LocationContext';
import { FavouritesProvider } from './context/FavouritesContext';
import { OwnerDashboardProvider } from './context/OwnerDashboardContext';
import Layout from './components/layout/Layout';
import ScrollToTop from './components/common/ScrollToTop';
import HomePage from './pages/HomePage';
import FindRoomPage from './pages/FindRoomPage';
import RoomDetailPage from './pages/RoomDetailPage';
import RentYourRoomPage from './pages/RentYourRoomPage';
import OwnerDashboardPage from './pages/OwnerDashboardPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import VerifyOtpPage from './pages/VerifyOtpPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import ProfilePage from './pages/ProfilePage';
import SavedRoomsPage from './pages/SavedRoomsPage';
import NotificationsPage from './pages/NotificationsPage';
import ChatPage from './pages/ChatPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <NotificationsProvider>
          <LocationProvider>
            <FavouritesProvider>
              <OwnerDashboardProvider>
                <BrowserRouter>
                  <ScrollToTop />
                  <Layout>
                    <Routes>
                      <Route path="/" element={<HomePage />} />
                      <Route path="/find-room" element={<FindRoomPage />} />
                      <Route path="/room/:id" element={<RoomDetailPage />} />
                      <Route path="/rent-your-room" element={<RentYourRoomPage />} />
                      <Route path="/owner/dashboard" element={<OwnerDashboardPage />} />
                      <Route path="/owner/dashboard/:section" element={<OwnerDashboardPage />} />
                      <Route path="/login" element={<LoginPage />} />
                      <Route path="/register" element={<RegisterPage />} />
                      <Route path="/verify-otp" element={<VerifyOtpPage />} />
                      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                      <Route path="/reset-password" element={<ResetPasswordPage />} />
                      <Route path="/profile" element={<ProfilePage />} />
                      <Route path="/saved-rooms" element={<SavedRoomsPage />} />
                      <Route path="/notifications" element={<NotificationsPage />} />
                      <Route path="/chat" element={<ChatPage />} />
                      <Route path="/chat/:conversationId" element={<ChatPage />} />
                      <Route path="/about" element={<AboutPage />} />
                      <Route path="/contact" element={<ContactPage />} />
                      <Route path="/admin/login" element={<AdminLoginPage />} />
                      <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
                      <Route path="/admin/dashboard/:section" element={<AdminDashboardPage />} />
                      <Route path="*" element={<NotFoundPage />} />
                    </Routes>
                  </Layout>
                </BrowserRouter>
              </OwnerDashboardProvider>
            </FavouritesProvider>
          </LocationProvider>
        </NotificationsProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}
