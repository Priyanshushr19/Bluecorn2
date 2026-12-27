import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  FolderTree,
  Loader2,
  MessageSquareQuote,
  Package,
  PhoneCall,
  Sparkles,
} from 'lucide-react';
import api from '../../services/api.js';

export default function OverviewSection() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/overview')
      .then((res) => setStats(res.data?.data || null))
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-gold" />
      </div>
    );
  }

  const cards = [
    { label: 'Total Products', value: stats?.totalProducts ?? 0, icon: Package },
    { label: 'Published Products', value: stats?.publishedProducts ?? 0, icon: Sparkles },
    { label: 'Categories', value: stats?.totalCategories ?? 0, icon: FolderTree },
    { label: 'Total Enquiries', value: stats?.totalEnquiries ?? 0, icon: MessageSquareQuote },
    { label: 'New Enquiries', value: stats?.newEnquiries ?? 0, icon: MessageSquareQuote, highlight: true },
    { label: 'Pending Callbacks', value: stats?.pendingCallbacks ?? 0, icon: PhoneCall, highlight: true },
    { label: 'Resolved Enquiries', value: stats?.resolvedEnquiries ?? 0, icon: CheckCircle2 },
  ];

  return (
    <div className="space-y-8">
      <div>
        <span className="label-gold">Dashboard Overview</span>
        <h1 className="mt-1 font-serif text-4xl text-ivory">Welcome Back</h1>
        <p className="mt-1 text-sm text-ivory/60">
          Live metrics directly from your MongoDB database.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, highlight }) => (
          <div
            key={label}
            className={`rounded-2xl border p-6 transition-colors ${
              highlight
                ? 'border-gold/45 bg-emerald-deep/90 shadow-gold-glow'
                : 'border-gold/20 bg-emerald-deep/60'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase tracking-[0.18em] text-ivory/60">
                {label}
              </span>
              <Icon className="h-4 w-4 text-gold" />
            </div>
            <p className="mt-4 font-serif text-4xl font-semibold text-champagne">{value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
