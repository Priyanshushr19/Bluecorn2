import { useEffect, useState } from 'react';
import { Loader2, Save, Search } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api.js';
import { formatDateTime } from '../../utils/formatters.js';

export default function EnquiriesSection({ type = 'price' }) {
  const config =
    type === 'callbacks'
      ? {
          title: 'Callback Requests',
          label: 'Incoming Calls',
          endpoint: '/admin/callbacks',
          statuses: ['Pending', 'Scheduled', 'Completed', 'No Answer', 'Closed'],
        }
      : type === 'contact'
      ? {
          title: 'Contact Enquiries',
          label: 'General Messages',
          endpoint: '/admin/contact-enquiries',
          statuses: ['New', 'In Progress', 'Resolved', 'Closed'],
        }
      : {
          title: 'Price Enquiries',
          label: 'Quote Requests',
          endpoint: '/admin/enquiries',
          statuses: ['New', 'In Progress', 'Quoted', 'Resolved', 'Closed'],
        };

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [notesMap, setNotesMap] = useState({});
  const [statusMap, setStatusMap] = useState({});
  const [savingId, setSavingId] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(config.endpoint, {
        params: {
          limit: 50,
          ...(search ? { search } : {}),
          ...(statusFilter ? { status: statusFilter } : {}),
        },
      });
      const data = res.data?.data || [];
      setItems(data);
      const nextNotes = {};
      const nextStatuses = {};
      data.forEach((item) => {
        nextNotes[item._id] = item.internalNotes || '';
        nextStatuses[item._id] = item.status || config.statuses[0];
      });
      setNotesMap(nextNotes);
      setStatusMap(nextStatuses);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [type, statusFilter, search]);

  const handleUpdate = async (id) => {
    setSavingId(id);
    setFeedback('');
    setError('');
    try {
      await api.put(`${config.endpoint}/${id}`, {
        status: statusMap[id],
        internalNotes: notesMap[id],
      });
      setFeedback('Record updated.');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="label-gold">{config.label}</span>
        <h1 className="mt-1 font-serif text-4xl text-ivory">{config.title}</h1>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-4 top-3.5 h-4 w-4 text-gold/70" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, phone, email, or product..."
            className="input-botanical pl-11"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-botanical w-full sm:w-48"
        >
          <option value="" className="bg-midnight">All Statuses</option>
          {config.statuses.map((s) => (
            <option key={s} value={s} className="bg-midnight">
              {s}
            </option>
          ))}
        </select>
      </div>

      {feedback && (
        <div className="rounded-xl border border-gold/40 bg-emerald-deep/80 px-4 py-3 text-sm text-champagne">
          {feedback}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-red-400/40 bg-red-950/50 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-gold" />
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-gold/20 bg-emerald-deep/50 p-10 text-center text-sm text-ivory/55">
          No {config.title.toLowerCase()} found.
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={item._id}
              className="rounded-2xl border border-gold/20 bg-emerald-deep/65 p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="font-serif text-2xl text-champagne">
                    {item.fullName || item.customerName}
                  </h3>
                  <p className="text-xs text-ivory/65">
                    {item.email && <span className="mr-3">{item.email}</span>}
                    {(item.phone || item.phoneNumber) && (
                      <a
                        href={`tel:${item.phone || item.phoneNumber}`}
                        className="text-gold hover:underline"
                      >
                        {item.phone || item.phoneNumber}
                      </a>
                    )}
                  </p>
                  <p className="text-[11px] text-ivory/45">{formatDateTime(item.createdAt)}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={statusMap[item._id] || item.status}
                    onChange={(e) =>
                      setStatusMap((p) => ({ ...p, [item._id]: e.target.value }))
                    }
                    className="input-botanical w-auto py-2 text-xs"
                  >
                    {config.statuses.map((s) => (
                      <option key={s} value={s} className="bg-midnight">
                        {s}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={savingId === item._id}
                    onClick={() => handleUpdate(item._id)}
                    className="btn-gold px-4 py-2 text-[11px]"
                  >
                    {savingId === item._id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <>
                        <Save className="h-3.5 w-3.5" />
                        Save
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="mt-4 grid gap-3 border-t border-gold/15 pt-4 text-sm text-ivory/80 sm:grid-cols-2">
                {item.productName && (
                  <p>
                    <span className="text-ivory/45">Product:</span> {item.productName}
                  </p>
                )}
                {item.quantity !== undefined && (
                  <p>
                    <span className="text-ivory/45">Quantity:</span> {item.quantity} {item.unit}
                  </p>
                )}
                {item.preferredCallbackTime && (
                  <p>
                    <span className="text-ivory/45">Preferred Time:</span>{' '}
                    {item.preferredCallbackTime}
                  </p>
                )}
                {item.subject && (
                  <p className="sm:col-span-2">
                    <span className="text-ivory/45">Subject:</span> {item.subject}
                  </p>
                )}
                {item.message && (
                  <p className="sm:col-span-2 text-ivory/75">
                    <span className="text-ivory/45">Message:</span> {item.message}
                  </p>
                )}
              </div>

              <div className="mt-4">
                <label className="mb-1 block text-[10px] uppercase tracking-[0.2em] text-gold/80">
                  Internal Admin Notes
                </label>
                <textarea
                  rows="2"
                  value={notesMap[item._id] || ''}
                  onChange={(e) =>
                    setNotesMap((p) => ({ ...p, [item._id]: e.target.value }))
                  }
                  placeholder="Add internal follow-up notes..."
                  className="input-botanical resize-none text-xs"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
