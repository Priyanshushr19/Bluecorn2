import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  FileText,
  FolderTree,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  MessageSquareQuote,
  Package,
  PhoneCall,
  Settings,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import CompanyLogo from '../components/common/CompanyLogo.jsx';
import OverviewSection from '../admin/sections/OverviewSection.jsx';
import ProductsSection from '../admin/sections/ProductsSection.jsx';
import CategoriesSection from '../admin/sections/CategoriesSection.jsx';
import EnquiriesSection from '../admin/sections/EnquiriesSection.jsx';
import SettingsSection from '../admin/sections/SettingsSection.jsx';
import SeoHead from '../components/common/SeoHead.jsx';

const NAV = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'categories', label: 'Categories', icon: FolderTree },
  { id: 'enquiries', label: 'Price Enquiries', icon: MessageSquareQuote },
  { id: 'callbacks', label: 'Callback Requests', icon: PhoneCall },
  { id: 'contact', label: 'Contact Enquiries', icon: Mail },
  { id: 'settings', label: 'Company Settings', icon: Settings },
  { id: 'content', label: 'Website Content', icon: FileText },
];

export default function AdminDashboard() {
  const { isAuthenticated, loading, checked, admin, logout, checkSession } = useAuth();
  const [active, setActive] = useState('overview');
  const navigate = useNavigate();

  useEffect(() => {
    if (!checked) {
      checkSession();
    }
  }, [checked, checkSession]);

  if (!checked || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-midnight">
        <Loader2 className="h-8 w-8 animate-spin text-gold" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-midnight lg:flex">
      <SeoHead title="Admin Dashboard | BLUECORN" />

      {/* Sidebar */}
      <aside className="flex flex-col border-b border-gold/20 bg-[#05130E] lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between px-6 py-6">
          <Link to="/">
            <CompanyLogo />
          </Link>
        </div>

        <nav className="flex gap-1 overflow-x-auto px-3 pb-4 lg:flex-1 lg:flex-col lg:overflow-visible lg:px-4">
          {NAV.map(({ id, label, icon: Icon }) => {
            const isActive = active === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActive(id)}
                className={`flex shrink-0 items-center gap-3 rounded-xl px-4 py-2.5 text-left text-xs font-medium uppercase tracking-[0.14em] transition-all ${
                  isActive
                    ? 'border border-gold/40 bg-emerald-deep text-champagne shadow-gold-glow'
                    : 'border border-transparent text-ivory/65 hover:bg-emerald-deep/45 hover:text-ivory'
                }`}
              >
                <Icon className="h-4 w-4 text-gold" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="hidden border-t border-gold/15 p-4 lg:block">
          <p className="truncate px-2 text-xs text-ivory/50">{admin?.email}</p>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 flex w-full items-center gap-2 rounded-xl border border-gold/25 px-4 py-2.5 text-xs uppercase tracking-[0.14em] text-ivory/75 transition-colors hover:border-red-400/50 hover:text-red-200"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 lg:p-10">
        {active === 'overview' && <OverviewSection />}
        {active === 'products' && <ProductsSection />}
        {active === 'categories' && <CategoriesSection />}
        {active === 'enquiries' && <EnquiriesSection type="price" />}
        {active === 'callbacks' && <EnquiriesSection type="callbacks" />}
        {active === 'contact' && <EnquiriesSection type="contact" />}
        {active === 'settings' && <SettingsSection mode="company" />}
        {active === 'content' && <SettingsSection mode="content" />}
      </main>
    </div>
  );
}
