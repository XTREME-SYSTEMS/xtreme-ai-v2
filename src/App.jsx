import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ScrollToTop from './components/ScrollToTop';
import { AutoBuildProvider } from '@/lib/AutoBuildContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import BrandLoader from '@/components/BrandLoader';
import { ThemeProvider } from '@/lib/ThemeContext';
import { PreviewProvider } from '@/lib/PreviewContext';

// Public marketing site
import Marketing from '@/pages/Marketing';
import Pricing from '@/pages/Pricing';
import About from '@/pages/About';
import Contact from '@/pages/Contact';
import FreeAuditPage from '@/pages/FreeAuditPage';
import CouponPage from '@/pages/CouponPage';
import SeoLanding from '@/pages/SeoLanding';
import ThankYou from '@/pages/ThankYou';

// Auth
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';
import Mfa from '@/pages/Mfa';
import OAuthConsent from '@/pages/OAuthConsent';

// The product: the autonomous builder + its company knowledge base
import XtremeBuilder from '@/pages/xtreme/XtremeBuilder';
import XtremePaths from '@/pages/xtreme/XtremePaths';
import Knowledge from '@/pages/Knowledge';

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin, isAuthenticated } = useAuth();

  // Show branded loader while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth) {
    return <BrandLoader />;
  }

  // Handle authentication errors
  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      // Redirect to login automatically
      navigateToLogin();
      return null;
    }
  }

  // Render the main app
  return (
    <Routes>
      <Route path="/" element={isAuthenticated && new URLSearchParams(window.location.search).get('view') !== 'site' ? <Navigate to="/xtreme-builder" replace /> : <Marketing />} />
      <Route path="/pricing" element={<Pricing />} />
      <Route path="/ThankYou" element={<ThankYou />} />
      <Route path="/seo/:slug" element={<SeoLanding />} />
      <Route path="/coupon" element={<CouponPage />} />
      <Route path="/free-audit" element={<FreeAuditPage />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/mfa" element={<Mfa />} />
      <Route path="/oauth/consent" element={<OAuthConsent />} />
      {/* The autonomous builder — full-screen workspace, deliberately outside any admin chrome. */}
      <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
        <Route path="/xtreme-builder" element={<XtremeBuilder />} />
        <Route path="/xtreme-builder/paths" element={<XtremePaths />} />
        <Route path="/knowledge" element={<Knowledge />} />
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};


function App() {

  return (
    <AuthProvider>
      <ThemeProvider>
        <PreviewProvider>
          <AutoBuildProvider>
            <QueryClientProvider client={queryClientInstance}>
              <Router>
              <ScrollToTop />
              <AuthenticatedApp />
              </Router>
              <Toaster />
            </QueryClientProvider>
          </AutoBuildProvider>
        </PreviewProvider>
      </ThemeProvider>
    </AuthProvider>
  )
}

export default App