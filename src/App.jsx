import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import CustomCursor from './components/CustomCursor';
import TechFx from './components/TechFx';
import { PaletteProvider } from './theme/PaletteContext';
import { AuthProvider, useAuth } from './admin/AuthContext';
import { NotificationsProvider } from './admin/NotificationsContext';

const Home = lazy(() => import('./pages/Home'));
const Services = lazy(() => import('./pages/Services'));
const Portfolio = lazy(() => import('./pages/Portfolio'));
const Privacy = lazy(() => import('./pages/Privacy'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const Career = lazy(() => import('./pages/Career'));
const NotFound = lazy(() => import('./pages/NotFound'));
const AdminLogin = lazy(() => import('./admin/AdminLogin'));
const AdminLayout = lazy(() => import('./admin/AdminLayout'));
const ForgotPassword = lazy(() => import('./admin/ForgotPassword'));
const ResetPassword = lazy(() => import('./admin/ResetPassword'));
const ChangePassword = lazy(() => import('./admin/ChangePassword'));
const AudioSettings = lazy(() => import('./admin/AudioSettings'));
const Dashboard = lazy(() => import('./admin/Dashboard'));
const Activity = lazy(() => import('./admin/Activity'));
const ColorTheme = lazy(() => import('./admin/ColorTheme'));
const CursorControl = lazy(() => import('./admin/CursorControl'));
const Vault = lazy(() => import('./admin/Vault'));
const WorkHub = lazy(() => import('./admin/WorkHub'));
const PlatformPage = lazy(() => import('./admin/PlatformPage'));
const GmailInbox = lazy(() => import('./admin/GmailInbox'));
const WhatsApp = lazy(() => import('./admin/WhatsApp'));
const Announcements = lazy(() => import('./admin/Announcements'));
const Messages = lazy(() => import('./admin/Messages'));
const MessageDetail = lazy(() => import('./admin/MessageDetail'));

/** One shared unread-count state for the admin navbar and the public footer lock icon; idle unless an admin is signed in. */
function NotificationsGate({ children }) {
  const { admin } = useAuth();
  return <NotificationsProvider enabled={Boolean(admin)}>{children}</NotificationsProvider>;
}

export default function App() {
  return (
    <PaletteProvider>
    <CustomCursor />
    <TechFx />
    <AuthProvider>
    <NotificationsGate>
    <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="services" element={<Services />} />
          <Route path="portfolio" element={<Portfolio />} />
          <Route path="about" element={<About />} />
          <Route path="career" element={<Career />} />
          <Route path="contact" element={<Contact />} />
          <Route path="privacy" element={<Privacy />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="admin">
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="login" element={<AdminLogin />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="reset-password" element={<ResetPassword />} />
          <Route element={<AdminLayout />}>
            <Route path="change-password" element={<ChangePassword />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="activity" element={<Activity />} />
            <Route path="work" element={<WorkHub />} />
            <Route path="vault" element={<Vault />} />
            <Route path="announcements" element={<Announcements />} />
            <Route path="hub/:id" element={<PlatformPage />} />
            <Route path="gmail" element={<GmailInbox />} />
            <Route path="whatsapp" element={<WhatsApp />} />
            <Route path="colors" element={<ColorTheme />} />
            <Route path="cursor" element={<CursorControl />} />
            <Route path="audio" element={<AudioSettings />} />
            <Route path="messages" element={<Messages />} />
            <Route path="messages/:id" element={<MessageDetail />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
    </NotificationsGate>
    </AuthProvider>
    </PaletteProvider>
  );
}
