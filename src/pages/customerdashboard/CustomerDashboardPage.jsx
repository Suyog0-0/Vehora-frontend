import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../api/axios';
import { Spinner } from '../../components/ui';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:7000';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmtDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

const statusMeta = {
  Pending:            { color: '#92400e', bg: '#fef3c7' },
  Approved:           { color: '#065f46', bg: '#d1fae5' },
  Rejected:           { color: '#991b1b', bg: '#fee2e2' },
  Completed:          { color: '#3730a3', bg: '#e0e7ff' },
  Cancelled:          { color: '#374151', bg: '#f3f4f6' },
  Ordered:            { color: '#5b21b6', bg: '#ede9fe' },
  Available:          { color: '#065f46', bg: '#d1fae5' },
  Scheduled:          { color: '#1e40af', bg: '#dbeafe' },
  Confirmed:          { color: '#065f46', bg: '#d1fae5' },
  'In Progress':      { color: '#92400e', bg: '#fef3c7' },
  'Pending Approval': { color: '#92400e', bg: '#fef3c7' },
  Paid:               { color: '#065f46', bg: '#d1fae5' },
  Unpaid:             { color: '#991b1b', bg: '#fee2e2' },
};

const StatusBadge = ({ status }) => {
  const m = statusMeta[status] || { color: '#374151', bg: '#f3f4f6' };
  return (
    <span style={{
      background: m.bg,
      color: m.color,
      fontSize: 10,
      fontWeight: 700,
      letterSpacing: '0.06em',
      padding: '3px 9px',
      borderRadius: 4,
      textTransform: 'uppercase',
      whiteSpace: 'nowrap',
      display: 'inline-block',
    }}>
      {status}
    </span>
  );
};

// ─── Icons ────────────────────────────────────────────────────────────────────
const CalendarIcon = ({ size = 16, color = 'currentColor' }) => (
  <svg width={size} height={size} fill="none" viewBox="0 0 24 24" stroke={color} strokeWidth={1.8}>
    <rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>
  </svg>
);

const BoxIcon = ({ size = 16, color = 'currentColor' }) => (
  <svg width={size} height={size} fill="none" viewBox="0 0 24 24" stroke={color} strokeWidth={1.8}>
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
  </svg>
);

const StarIcon = ({ size = 16, color = 'currentColor' }) => (
  <svg width={size} height={size} fill="none" viewBox="0 0 24 24" stroke={color} strokeWidth={1.8}>
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
  </svg>
);

const CarIcon = ({ size = 16, color = 'currentColor' }) => (
  <svg width={size} height={size} fill="none" viewBox="0 0 24 24" stroke={color} strokeWidth={1.8}>
    <path d="M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v9a2 2 0 0 1-2 2h-2"/>
    <circle cx="7.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>
  </svg>
);

const WrenchIcon = ({ size = 13, color = 'currentColor' }) => (
  <svg width={size} height={size} fill="none" viewBox="0 0 24 24" stroke={color} strokeWidth={2.2}>
    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
  </svg>
);

const GearIcon = ({ size = 13, color = 'currentColor' }) => (
  <svg width={size} height={size} fill="none" viewBox="0 0 24 24" stroke={color} strokeWidth={2.2}>
    <circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/>
  </svg>
);

// ─── Welcome Banner ───────────────────────────────────────────────────────────
const WelcomeBanner = ({ profile }) => {
  const hour     = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="bg-white rounded-xl border border-slate-100 shadow-[0_4px_20px_rgba(19,27,46,0.06)] p-6 mb-6 flex items-center justify-between">
      <div>
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
          {greeting}
        </p>
        <h1 className="text-2xl font-black text-[#0b1c30] tracking-tight mb-1">
          {profile?.fullName ?? '—'}
        </h1>
        <p className="text-sm text-slate-400 font-medium">
          {profile?.vehicleMake} {profile?.vehicleModel}
          {profile?.vehicleNumber && (
            <span className="ml-2 px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-500 text-xs font-bold">
              {profile.vehicleNumber}
            </span>
          )}
        </p>
      </div>

      <div className="w-16 h-16 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg overflow-hidden border-2 border-slate-100 flex-shrink-0">
        {profile?.profilePictureUrl ? (
          <img
            src={profile.profilePictureUrl.startsWith('http')
              ? profile.profilePictureUrl
              : `${API_BASE}${profile.profilePictureUrl}`}
            alt="avatar"
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <span className="text-2xl font-black text-white">
            {profile?.fullName?.charAt(0).toUpperCase()}
          </span>
        )}
      </div>
    </div>
  );
};

// ─── Stat Cards ───────────────────────────────────────────────────────────────
const statConfig = [
  {
    label: 'Appointments',
    icon: <CalendarIcon size={16} color="#4f46e5" />,
    iconBg: '#eef2ff',
    iconColor: '#4f46e5',
  },
  {
    label: 'Part Requests',
    icon: <BoxIcon size={16} color="#4f46e5" />,
    iconBg: '#eef2ff',
    iconColor: '#4f46e5',
  },
  {
    label: 'Reviews',
    icon: <StarIcon size={16} color="#4f46e5" />,
    iconBg: '#eef2ff',
    iconColor: '#4f46e5',
  },
  {
    label: 'Vehicle',
    icon: <CarIcon size={16} color="#4f46e5" />,
    iconBg: '#eef2ff',
    iconColor: '#4f46e5',
    badge: 'Registered',
  },
];

const StatCards = ({ appointments, parts, reviews }) => {
  const values = [appointments?.length ?? 0, parts?.length ?? 0, reviews?.length ?? 0, 1];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 20 }}>
      {statConfig.map((s, i) => (
        <div key={s.label} style={{
          background: '#fff',
          border: '1px solid #e8eaf0',
          borderRadius: 12,
          padding: '18px 20px',
          boxShadow: '0 1px 4px rgba(15,23,42,0.05)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <div style={{
              width: 34, height: 34, borderRadius: 8,
              background: s.iconBg,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              {s.icon}
            </div>
            {s.badge && (
              <span style={{
                fontSize: 10, fontWeight: 700, color: s.iconColor,
                background: s.iconBg, padding: '2px 8px',
                borderRadius: 4, letterSpacing: '0.05em', textTransform: 'uppercase',
              }}>
                {s.badge}
              </span>
            )}
          </div>
          <p style={{ fontSize: 10, fontWeight: 700, color: '#94a3b8', letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 4 }}>
            {s.label}
          </p>
          <p style={{ fontSize: 28, fontWeight: 800, color: '#0f172a', letterSpacing: '-0.03em', lineHeight: 1 }}>
            {values[i]}
          </p>
        </div>
      ))}
    </div>
  );
};

// ─── Shared Table Shell ───────────────────────────────────────────────────────
const SectionShell = ({ title, subtitle, count, accentColor, accentBg, icon, isLoading, isEmpty, emptyMsg, children }) => (
  <div style={{
    background: '#fff',
    border: '1px solid #e8eaf0',
    borderRadius: 12,
    overflow: 'hidden',
    boxShadow: '0 1px 4px rgba(15,23,42,0.05)',
  }}>
    {/* Header */}
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '14px 20px',
      borderBottom: '1px solid #f1f5f9',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{
          width: 30, height: 30, borderRadius: 7,
          background: accentBg,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          {icon}
        </div>
        <div>
          <p style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginBottom: 1 }}>{title}</p>
          <p style={{ fontSize: 11, color: '#94a3b8', fontWeight: 500 }}>{subtitle}</p>
        </div>
      </div>
      <span style={{
        fontSize: 11, fontWeight: 700, color: accentColor,
        background: accentBg, padding: '2px 9px', borderRadius: 4,
      }}>
        {count}
      </span>
    </div>

    {/* Body */}
    {isLoading ? (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}>
        <Spinner />
      </div>
    ) : isEmpty ? (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '44px 0', color: '#cbd5e1' }}>
        <div style={{ marginBottom: 8, opacity: 0.5 }}>{icon}</div>
        <p style={{ fontSize: 13, color: '#94a3b8', fontWeight: 500 }}>{emptyMsg}</p>
      </div>
    ) : children}
  </div>
);

const TableHeader = ({ cols }) => (
  <thead>
    <tr style={{ borderBottom: '1px solid #f1f5f9', background: '#f8fafc' }}>
      {cols.map((c) => (
        <th key={c} style={{
          padding: '9px 20px', textAlign: 'left',
          fontSize: 10, fontWeight: 700, letterSpacing: '0.07em',
          textTransform: 'uppercase', color: '#94a3b8',
        }}>
          {c}
        </th>
      ))}
    </tr>
  </thead>
);

// ─── Appointments Section ─────────────────────────────────────────────────────
const AppointmentsSection = ({ data, isLoading }) => {
  const items = (data ?? []).slice(0, 5);

  return (
    <SectionShell
      title="Appointments"
      subtitle="Upcoming service bookings"
      count={data?.length ?? 0}
      accentColor="#4f46e5"
      accentBg="#eef2ff"
      icon={<CalendarIcon size={14} color="#4f46e5" />}
      isLoading={isLoading}
      isEmpty={items.length === 0}
      emptyMsg="No appointments yet"
    >
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <TableHeader cols={['Service', 'Date', 'Status']} />
        <tbody>
          {items.map((a, i) => (
            <tr key={a.id ?? i} style={{ borderBottom: i < items.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
              <td style={{ padding: '12px 20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: 6,
                    background: '#eef2ff',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  }}>
                    <WrenchIcon size={12} color="#4f46e5" />
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#0f172a' }}>
                    {a.serviceType || 'Appointment'}
                  </span>
                </div>
              </td>
              <td style={{ padding: '12px 20px', fontSize: 13, color: '#64748b' }}>{fmtDate(a.scheduledDate)}</td>
              <td style={{ padding: '12px 20px' }}><StatusBadge status={a.status || 'Scheduled'} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </SectionShell>
  );
};

// ─── Part Requests Section ────────────────────────────────────────────────────
const PartRequestsSection = ({ data, isLoading }) => {
  const items = (data ?? []).slice(0, 5);

  return (
    <SectionShell
      title="Part Requests"
      subtitle="Your requested parts"
      count={data?.length ?? 0}
      accentColor="#4f46e5"
      accentBg="#eef2ff"
      icon={<BoxIcon size={14} color="#4f46e5" />}
      isLoading={isLoading}
      isEmpty={items.length === 0}
      emptyMsg="No part requests yet"
    >
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <TableHeader cols={['Part', 'Date', 'Status']} />
        <tbody>
          {items.map((p, i) => (
            <tr key={p.id ?? i} style={{ borderBottom: i < items.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
              <td style={{ padding: '12px 20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: 6,
                    background: '#eef2ff',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  }}>
                    <GearIcon size={12} color="#4f46e5" />
                  </div>
                  <div>
                    <p style={{ fontSize: 13, fontWeight: 600, color: '#0f172a', marginBottom: 1 }}>
                      {p.partName || 'Part Request'}
                    </p>
                    {p.category && (
                      <p style={{ fontSize: 11, color: '#94a3b8' }}>{p.category}</p>
                    )}
                  </div>
                </div>
              </td>
              <td style={{ padding: '12px 20px', fontSize: 13, color: '#64748b' }}>{fmtDate(p.createdAt)}</td>
              <td style={{ padding: '12px 20px' }}><StatusBadge status={p.status || 'Pending'} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </SectionShell>
  );
};

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────
const AvailablePartsSection = ({ data, isLoading }) => {
  const [page, setPage] = useState(1);
  const parts = (data ?? [])
    .filter((part) => part.name !== 'Default Part')
    .sort((a, b) => {
      const categoryCompare = a.category.localeCompare(b.category);
      if (categoryCompare !== 0) return categoryCompare;
      return a.name.localeCompare(b.name);
    });
  const pageSize = 8;
  const totalPages = Math.max(1, Math.ceil(parts.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const visibleParts = parts.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const stockStyle = (qty) => {
    if (qty <= 0) return { label: 'Out of stock', color: '#dc2626', bg: '#fef2f2', border: '#fecaca' };
    if (qty < 10) return { label: 'Low stock', color: '#d97706', bg: '#fffbeb', border: '#fde68a' };
    return { label: 'Available', color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' };
  };

  return (
    <section style={{
      background: '#fff',
      border: '1px solid #e8eaf0',
      borderRadius: 12,
      overflow: 'hidden',
      boxShadow: '0 1px 4px rgba(15,23,42,0.05)',
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '14px 20px',
        borderBottom: '1px solid #f1f5f9',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 30,
            height: 30,
            borderRadius: 7,
            background: '#eef2ff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <GearIcon size={14} color="#4f46e5" />
          </div>
          <div>
            <h2 style={{ fontSize: 13, fontWeight: 800, color: '#0f172a', marginBottom: 1 }}>
              Vehora Parts Availability
            </h2>
            <p style={{ fontSize: 11, color: '#94a3b8', fontWeight: 500 }}>
              Browse currently available parts
            </p>
          </div>
        </div>
        <span style={{
          fontSize: 11,
          fontWeight: 800,
          color: '#4f46e5',
          background: '#eef2ff',
          padding: '4px 10px',
          borderRadius: 6,
        }}>
          {parts.length} parts
        </span>
      </div>

      {isLoading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '28px 0' }}>
          <Spinner />
        </div>
      ) : parts.length === 0 ? (
        <div style={{
          background: '#fff',
          border: '1px solid #e8eaf0',
          borderRadius: 8,
          padding: '28px 20px',
          textAlign: 'center',
          color: '#94a3b8',
          fontSize: 13,
          fontWeight: 600,
        }}>
          No parts are listed right now.
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          gap: 12,
          padding: 16,
        }}>
          {visibleParts.map((part) => {
            const stock = stockStyle(part.stockQuantity);

            return (
              <article
                key={part.id}
                style={{
                  background: '#fff',
                  border: '1px solid #edf0f5',
                  borderRadius: 4,
                  minHeight: 142,
                  overflow: 'hidden',
                  boxShadow: '0 1px 2px rgba(15,23,42,0.04)',
                }}
              >
                <div style={{ padding: 10 }}>
                  <p style={{
                    minHeight: 34,
                    fontSize: 13,
                    fontWeight: 600,
                    color: '#0f172a',
                    lineHeight: 1.3,
                    marginBottom: 8,
                    overflow: 'hidden',
                  }}>
                    {part.name}
                  </p>
                  <p style={{ fontSize: 11, color: '#64748b', marginBottom: 8 }}>
                    {part.category}
                  </p>
                  <p style={{ fontSize: 16, fontWeight: 800, color: '#0f172a', marginBottom: 8 }}>
                    Rs. {Number(part.price).toFixed(2)}
                  </p>
                  <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    border: `1px solid ${stock.border}`,
                    borderRadius: 4,
                    background: stock.bg,
                    color: stock.color,
                    padding: '4px 7px',
                    fontSize: 11,
                    fontWeight: 800,
                  }}>
                    <span>{part.stockQuantity} units</span>
                    <span style={{ color: '#94a3b8' }}>|</span>
                    <span>{stock.label}</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {!isLoading && parts.length > pageSize && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-end',
          gap: 8,
          padding: '0 16px 16px',
        }}>
          <button
            type="button"
            onClick={() => setPage((value) => Math.max(1, value - 1))}
            disabled={currentPage === 1}
            style={{
              border: '1px solid #e2e8f0',
              borderRadius: 4,
              padding: '6px 10px',
              fontSize: 12,
              fontWeight: 700,
              color: currentPage === 1 ? '#cbd5e1' : '#334155',
              background: '#fff',
              cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
            }}
          >
            Previous
          </button>
          <span style={{ fontSize: 12, fontWeight: 700, color: '#64748b' }}>
            Page {currentPage} of {totalPages}
          </span>
          <button
            type="button"
            onClick={() => setPage((value) => Math.min(totalPages, value + 1))}
            disabled={currentPage === totalPages}
            style={{
              border: '1px solid #e2e8f0',
              borderRadius: 4,
              padding: '6px 10px',
              fontSize: 12,
              fontWeight: 700,
              color: currentPage === totalPages ? '#cbd5e1' : '#334155',
              background: '#fff',
              cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
            }}
          >
            Next
          </button>
        </div>
      )}
    </section>
  );
};

const CustomerDashboardPage = () => {
  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ['customerProfile'],
    queryFn: () => api.get('/profile/customer').then((r) => r.data),
  });

  const { data: appointments, isLoading: apptLoading } = useQuery({
    queryKey: ['appointments'],
    queryFn: () => api.get('/serviceappointments').then((r) => r.data.data),
  });

  const { data: parts, isLoading: partsLoading } = useQuery({
    queryKey: ['partRequests'],
    queryFn: () => api.get('/partrequests').then((r) => r.data.data),
  });

  const { data: availableParts, isLoading: availablePartsLoading } = useQuery({
    queryKey: ['parts'],
    queryFn: () => api.get('/parts').then((r) => r.data),
  });

  const { data: reviews } = useQuery({
    queryKey: ['reviews'],
    queryFn: () => api.get('/servicereviews').then((r) => r.data.data),
  });

  if (profileLoading) return <Spinner />;

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto' }}>
      {/* Page heading */}
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 20, fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em', marginBottom: 2 }}>
          Dashboard
        </h1>
        <p style={{ fontSize: 13, color: '#94a3b8', fontWeight: 500 }}>
          Welcome back — here's your overview
        </p>
      </div>

      <WelcomeBanner profile={profile} />
      <StatCards appointments={appointments} parts={parts} reviews={reviews} />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
        <AppointmentsSection data={appointments} isLoading={apptLoading} />
        <PartRequestsSection data={parts} isLoading={partsLoading} />
      </div>

      <AvailablePartsSection data={availableParts} isLoading={availablePartsLoading} />
    </div>
  );
};

export default CustomerDashboardPage;
