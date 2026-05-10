import { useQuery } from '@tanstack/react-query';
import api from '../../api/axios';
import { Spinner } from '../../components/ui';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:7000';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmtDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

const statusMeta = {
  Pending:            { color: '#d97706', bg: '#fef3c7' },
  Approved:           { color: '#059669', bg: '#d1fae5' },
  Rejected:           { color: '#dc2626', bg: '#fee2e2' },
  Completed:          { color: '#6366f1', bg: '#ede9fe' },
  Cancelled:          { color: '#6b7280', bg: '#f3f4f6' },
  Ordered:            { color: '#7c3aed', bg: '#ede9fe' },
  Available:          { color: '#059669', bg: '#d1fae5' },
  Scheduled:          { color: '#2563eb', bg: '#dbeafe' },
  Confirmed:          { color: '#059669', bg: '#d1fae5' },
  'In Progress':      { color: '#d97706', bg: '#fef3c7' },
  'Pending Approval': { color: '#d97706', bg: '#fef3c7' },
  Paid:               { color: '#059669', bg: '#d1fae5' },
  Unpaid:             { color: '#dc2626', bg: '#fee2e2' },
};

const StatusBadge = ({ status }) => {
  const m = statusMeta[status] || { color: '#6b7280', bg: '#f3f4f6' };
  return (
    <span style={{
      background: m.bg, color: m.color,
      fontSize: 11, fontWeight: 700, letterSpacing: '0.04em',
      padding: '3px 10px', borderRadius: 99, textTransform: 'uppercase',
      whiteSpace: 'nowrap',
    }}>
      {status}
    </span>
  );
};

// ─── Card ─────────────────────────────────────────────────────────────────────
const Card = ({ children, style = {} }) => (
  <div style={{
    background: '#fff', borderRadius: 16,
    border: '1px solid #f1f5f9',
    boxShadow: '0 2px 16px rgba(99,102,241,0.06)',
    padding: '20px 22px', ...style,
  }}>
    {children}
  </div>
);

// ─── Section Header ───────────────────────────────────────────────────────────
const SectionHeader = ({ emoji, title, count }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
    <div style={{
      width: 36, height: 36, borderRadius: 10,
      background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: 18, flexShrink: 0,
    }}>
      {emoji}
    </div>
    <p style={{ margin: 0, flex: 1, fontSize: 15, fontWeight: 700, color: '#0f172a' }}>
      {title}
    </p>
    {count !== undefined && (
      <span style={{
        background: '#ede9fe', color: '#6366f1',
        fontSize: 12, fontWeight: 700, padding: '2px 10px', borderRadius: 99,
      }}>
        {count}
      </span>
    )}
  </div>
);

// ─── Empty ────────────────────────────────────────────────────────────────────
const Empty = ({ text }) => (
  <div style={{
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    padding: '28px 0', gap: 8,
  }}>
    <div style={{ fontSize: 28, opacity: 0.2 }}>◯</div>
    <p style={{ margin: 0, fontSize: 13, color: '#94a3b8' }}>{text}</p>
  </div>
);

// ─── Generic Row ──────────────────────────────────────────────────────────────
const Row = ({ iconBg, icon, title, sub, right, last }) => (
  <div style={{
    display: 'flex', alignItems: 'center', gap: 14,
    padding: '12px 0',
    borderBottom: last ? 'none' : '1px solid #f8fafc',
  }}>
    <div style={{
      width: 38, height: 38, borderRadius: 10,
      background: iconBg, flexShrink: 0,
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17,
    }}>
      {icon}
    </div>
    <div style={{ flex: 1, minWidth: 0 }}>
      <p style={{
        margin: 0, fontSize: 13, fontWeight: 600, color: '#1e293b',
        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
      }}>
        {title}
      </p>
      {sub && <p style={{ margin: 0, fontSize: 12, color: '#94a3b8', marginTop: 2 }}>{sub}</p>}
    </div>
    <div style={{ flexShrink: 0 }}>{right}</div>
  </div>
);

// ─── Profile Avatar ───────────────────────────────────────────────────────────
const ProfileAvatar = ({ profile, size = 60 }) => {
  const initial = profile?.fullName?.charAt(0).toUpperCase() ?? '?';
  const rawUrl  = profile?.profilePictureUrl ?? null;
  const avatarUrl = rawUrl
    ? rawUrl.startsWith('http') ? rawUrl : `${API_BASE}${rawUrl}`
    : null;

  return (
    <div style={{
      width: size, height: size,
      borderRadius: size * 0.27,
      background: 'rgba(255,255,255,0.2)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.43, fontWeight: 800, color: '#fff',
      flexShrink: 0,
      border: '2px solid rgba(255,255,255,0.35)',
      overflow: 'hidden',
    }}>
      {avatarUrl ? (
        <img
          src={avatarUrl}
          alt={profile?.fullName ?? 'Profile'}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={(e) => { e.target.style.display = 'none'; }}
        />
      ) : (
        initial
      )}
    </div>
  );
};

// ─── Appointments ─────────────────────────────────────────────────────────────
const AppointmentsSection = ({ data, isLoading }) => {
  const items = (data ?? []).slice(0, 4);
  return (
    <Card>
      <SectionHeader emoji="📅" title="Upcoming Appointments" count={data?.length ?? 0} />
      {isLoading ? <Spinner /> : items.length === 0 ? <Empty text="No appointments yet" /> : (
        items.map((a, i) => (
          <Row
            key={a.id ?? i}
            iconBg="#eff6ff" icon="🗓️"
            title={a.serviceType || 'Appointment'}
            sub={`${fmtDate(a.scheduledDate)}${a.vehicleDetails ? ` · ${a.vehicleDetails}` : ''}`}
            right={<StatusBadge status={a.status || 'Scheduled'} />}
            last={i === items.length - 1}
          />
        ))
      )}
    </Card>
  );
};

// ─── Part Requests ────────────────────────────────────────────────────────────
const PartRequestsSection = ({ data, isLoading }) => {
  const items = (data ?? []).slice(0, 4);
  return (
    <Card>
      <SectionHeader emoji="📦" title="Part Requests" count={data?.length ?? 0} />
      {isLoading ? <Spinner /> : items.length === 0 ? <Empty text="No part requests yet" /> : (
        items.map((p, i) => (
          <Row
            key={p.id ?? i}
            iconBg="#f0fdf4" icon="🔩"
            title={p.partName || 'Part Request'}
            sub={`${fmtDate(p.createdAt)}${p.quantityRequested ? ` · Qty: ${p.quantityRequested}` : ''}${p.category ? ` · ${p.category}` : ''}`}
            right={<StatusBadge status={p.status || 'Pending'} />}
            last={i === items.length - 1}
          />
        ))
      )}
    </Card>
  );
};

// ─── Welcome Banner ───────────────────────────────────────────────────────────
const WelcomeBanner = ({ profile }) => {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div style={{
      borderRadius: 20,
      background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 60%, #a78bfa 100%)',
      padding: '28px 32px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      marginBottom: 24, position: 'relative', overflow: 'hidden',
    }}>
      <div style={{ position: 'absolute', right: -30, top: -30, width: 140, height: 140, borderRadius: '50%', background: 'rgba(255,255,255,0.08)' }} />
      <div style={{ position: 'absolute', right: 60, bottom: -40, width: 100, height: 100, borderRadius: '50%', background: 'rgba(255,255,255,0.06)' }} />

      <div style={{ position: 'relative' }}>
        <p style={{ margin: 0, fontSize: 13, color: 'rgba(255,255,255,0.75)', fontWeight: 500 }}>
          {greeting} 👋
        </p>
        <h1 style={{ margin: '4px 0 6px', fontSize: 26, fontWeight: 800, color: '#fff', letterSpacing: '-0.5px' }}>
          {profile?.fullName ?? '—'}
        </h1>
        <p style={{ margin: 0, fontSize: 13, color: 'rgba(255,255,255,0.7)' }}>
          {profile?.vehicleMake} {profile?.vehicleModel}
          {profile?.vehicleNumber && ` · ${profile.vehicleNumber}`}
        </p>
      </div>

      <div style={{ position: 'relative', zIndex: 1 }}>
        <ProfileAvatar profile={profile} size={64} />
      </div>
    </div>
  );
};

// ─── Stats Row ────────────────────────────────────────────────────────────────
const StatsRow = ({ appointments, parts, reviews }) => {
  const stats = [
    { label: 'Appointments',  value: appointments?.length ?? 0, emoji: '📅', color: '#2563eb', bg: '#eff6ff' },
    { label: 'Part Requests', value: parts?.length ?? 0,        emoji: '📦', color: '#059669', bg: '#f0fdf4' },
    { label: 'Reviews',       value: reviews?.length ?? 0,      emoji: '⭐', color: '#7c3aed', bg: '#fdf4ff' },
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 24 }}>
      {stats.map((s) => (
        <div key={s.label} style={{
          background: '#fff', borderRadius: 14,
          border: '1px solid #f1f5f9',
          boxShadow: '0 2px 12px rgba(99,102,241,0.05)',
          padding: '14px 16px',
        }}>
          <div style={{ width: 36, height: 36, borderRadius: 9, background: s.bg, marginBottom: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>
            {s.emoji}
          </div>
          <p style={{ margin: 0, fontSize: 18, fontWeight: 800, color: s.color, lineHeight: 1 }}>{s.value}</p>
          <p style={{ margin: '4px 0 0', fontSize: 11, color: '#94a3b8' }}>{s.label}</p>
        </div>
      ))}
    </div>
  );
};

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────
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

  const { data: reviews, isLoading: reviewsLoading } = useQuery({
    queryKey: ['reviews'],
    queryFn: () => api.get('/servicereviews').then((r) => r.data.data),
  });

  if (profileLoading) return <Spinner />;

  return (
    <div style={{ maxWidth: 860, margin: '0 auto' }}>
      <WelcomeBanner profile={profile} />
      <StatsRow appointments={appointments} parts={parts} reviews={reviews} />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginBottom: 18 }}>
        <AppointmentsSection data={appointments} isLoading={apptLoading} />
        <PartRequestsSection data={parts}        isLoading={partsLoading} />
      </div>
    </div>
  );
};

export default CustomerDashboardPage;