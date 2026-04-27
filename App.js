import React, { useState, useEffect, useCallback } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell
} from 'recharts';

// ─── DESIGN TOKENS ─────────────────────────────────────────────────────────────
const C = {
  bg: '#0B1220',
  bg2: '#111827',
  card: 'rgba(17,24,39,0.75)',
  border: 'rgba(0,245,160,0.15)',
  borderHover: 'rgba(0,245,160,0.4)',
  grad: 'linear-gradient(135deg, #00F5A0, #00D9F5)',
  gradRev: 'linear-gradient(135deg, #00D9F5, #00F5A0)',
  glow: '0 0 24px rgba(0,245,160,0.25)',
  glowStrong: '0 0 40px rgba(0,245,160,0.4)',
  critical: '#FF4D4F',
  high: '#F97316',
  medium: '#FACC15',
  low: '#22C55E',
  info: '#38BDF8',
  text: '#E2E8F0',
  textMuted: '#94A3B8',
  teal: '#00F5A0',
  cyan: '#00D9F5',
};

// ─── MOCK DATA (for demo without backend) ──────────────────────────────────────
const MOCK_USER = { user_id: 1, name: 'Arjun Sharma', email: 'arjun.sharma@gmail.com', phone: '9876543210', member_id: 'MEM-A1B2C3D4', pan: 'ABCPS1234D', role: 'user' };
const MOCK_ADMIN = { user_id: 99, name: 'System Admin', email: 'admin@privacytracker.com', role: 'admin' };

const MOCK_RISK = { score: 95, risk_level: 'Critical', leak_count: 3, last_updated: new Date().toISOString(), critical_data_exposed: '["Password","Aadhaar"]' };

const MOCK_LEAKS = [
  { log_id: 1, date_detected: '2024-01-15T10:30:00Z', data_type: 'Email', severity: 'Medium', notes: 'Email found in LinkedIn 2021 breach', breach: { source: 'LinkedIn 2021', breach_year: 2021 } },
  { log_id: 2, date_detected: '2024-02-20T14:00:00Z', data_type: 'Password', severity: 'Critical', notes: 'Password hash exposed in Adobe 2013 breach', breach: { source: 'Adobe 2013', breach_year: 2013 } },
  { log_id: 3, date_detected: '2024-03-10T09:15:00Z', data_type: 'Aadhaar', severity: 'Critical', notes: 'Aadhaar data found in 2023 leak', breach: { source: 'Aadhaar Data Leak 2023', breach_year: 2023 } },
  { log_id: 4, date_detected: '2023-11-05T16:45:00Z', data_type: 'Phone', severity: 'High', notes: 'Phone exposed in Facebook breach', breach: { source: 'Facebook 2019', breach_year: 2019 } },
  { log_id: 5, date_detected: '2023-08-22T11:00:00Z', data_type: 'PAN', severity: 'High', notes: 'PAN data in dark web marketplace', breach: { source: 'Unknown Marketplace', breach_year: 2023 } },
];

const MOCK_ALERTS = [
  { alert_id: 1, date: '2024-03-10T09:16:00Z', message: '🚨 New Critical severity leak detected. Your Aadhaar data was found in a breach. Immediate action recommended.', status: 'Pending', alert_type: 'New Leak' },
  { alert_id: 2, date: '2024-03-10T09:16:00Z', message: '⚠️ Your risk level has been upgraded from High to Critical. Your current risk score is 95.', status: 'Pending', alert_type: 'Risk Update' },
  { alert_id: 3, date: '2024-02-20T14:01:00Z', message: '🔴 New Critical severity leak detected. Your Password data was found in a breach.', status: 'Read', alert_type: 'New Leak' },
  { alert_id: 4, date: '2024-01-15T10:31:00Z', message: '🟠 New Medium severity leak detected. Your Email data was found in LinkedIn 2021 breach.', status: 'Read', alert_type: 'New Leak' },
  { alert_id: 5, date: '2024-01-01T00:00:00Z', message: '🛡️ Welcome to Privacy Risk Tracker. Your account has been set up.', status: 'Read', alert_type: 'System' },
];

const MOCK_TREND = [
  { date: '2023-08', score: 20, label: 'Aug 23' },
  { date: '2023-11', score: 40, label: 'Nov 23' },
  { date: '2024-01', score: 50, label: 'Jan 24' },
  { date: '2024-02', score: 90, label: 'Feb 24' },
  { date: '2024-03', score: 95, label: 'Mar 24' },
];

const MOCK_ADMIN_USERS = [
  { user_id: 1, name: 'Arjun Sharma', email: 'arjun.sharma@gmail.com', member_id: 'MEM-A1B2C3D4', is_active: true, riskScore: { score: 95, risk_level: 'Critical', leak_count: 3 } },
  { user_id: 2, name: 'Priya Nair', email: 'priya.nair@gmail.com', member_id: 'MEM-B2C3D4E5', is_active: true, riskScore: { score: 60, risk_level: 'Medium', leak_count: 2 } },
  { user_id: 3, name: 'Rohan Mehta', email: 'rohan.mehta@gmail.com', member_id: 'MEM-C3D4E5F6', is_active: true, riskScore: { score: 5, risk_level: 'Low', leak_count: 1 } },
];

const MOCK_ANALYTICS = {
  overview: { totalUsers: 3, totalLeaks: 6, totalBreaches: 5, criticalLeaks: 2, highLeaks: 2, pendingAlerts: 2, recentLeaks: 3 },
  riskDistribution: [
    { risk_level: 'Critical', count: '1' },
    { risk_level: 'High', count: '0' },
    { risk_level: 'Medium', count: '1' },
    { risk_level: 'Low', count: '1' },
  ],
  leaksByType: [
    { data_type: 'Email', count: '2' },
    { data_type: 'Password', count: '1' },
    { data_type: 'Aadhaar', count: '1' },
    { data_type: 'Phone', count: '1' },
    { data_type: 'PAN', count: '1' },
  ],
};

// ─── UTILITIES ──────────────────────────────────────────────────────────────────
const severityColor = (s) => ({ Critical: C.critical, High: C.high, Medium: C.medium, Low: C.low }[s] || C.textMuted);
const severityBg = (s) => ({ Critical: 'rgba(255,77,79,0.15)', High: 'rgba(249,115,22,0.15)', Medium: 'rgba(250,204,21,0.12)', Low: 'rgba(34,197,94,0.12)' }[s] || 'rgba(148,163,184,0.1)');
const statusColor = (s) => ({ Pending: C.medium, Sent: C.info, Read: C.textMuted, Dismissed: 'rgba(148,163,184,0.4)' }[s] || C.textMuted);
const alertTypeColor = (t) => ({ 'New Leak': C.critical, 'Risk Update': C.medium, System: C.info, Warning: C.high }[t] || C.textMuted);
const fmtDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
const fmtTime = (d) => new Date(d).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
const timeAgo = (d) => {
  const diff = Date.now() - new Date(d).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
};

// ─── BASE COMPONENTS ────────────────────────────────────────────────────────────
const GlassCard = ({ children, style = {}, hover = false, onClick, className = '' }) => {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: C.card,
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        border: `1px solid ${hovered && hover ? C.borderHover : C.border}`,
        borderRadius: 20,
        boxShadow: hovered && hover ? C.glowStrong : '0 4px 24px rgba(0,0,0,0.3)',
        transition: 'all 0.3s ease',
        transform: hovered && hover ? 'translateY(-2px)' : 'translateY(0)',
        cursor: onClick ? 'pointer' : 'default',
        ...style,
      }}
    >
      {children}
    </div>
  );
};

const GradBtn = ({ children, onClick, style = {}, variant = 'primary', disabled = false, size = 'md' }) => {
  const [hovered, setHovered] = useState(false);
  const padding = { sm: '8px 16px', md: '12px 24px', lg: '14px 32px' }[size];
  const fontSize = { sm: 12, md: 14, lg: 16 }[size];
  const bg = variant === 'primary' ? C.grad : variant === 'danger' ? 'linear-gradient(135deg,#FF4D4F,#FF7875)' : 'rgba(255,255,255,0.08)';
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: bg,
        border: variant === 'ghost' ? `1px solid ${C.border}` : 'none',
        color: variant === 'ghost' ? C.text : '#0B1220',
        fontWeight: 700,
        fontFamily: 'Poppins, sans-serif',
        fontSize,
        padding,
        borderRadius: 12,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        transform: hovered && !disabled ? 'scale(1.03)' : 'scale(1)',
        boxShadow: hovered && !disabled ? C.glow : 'none',
        transition: 'all 0.2s ease',
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </button>
  );
};

const Badge = ({ label, severity }) => (
  <span style={{
    background: severityBg(severity),
    color: severityColor(severity),
    border: `1px solid ${severityColor(severity)}40`,
    padding: '3px 10px',
    borderRadius: 20,
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
    fontFamily: 'Poppins, sans-serif',
  }}>
    {label || severity}
  </span>
);

const Input = ({ label, type = 'text', value, onChange, placeholder, icon }) => {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ marginBottom: 16 }}>
      {label && <label style={{ display: 'block', color: C.textMuted, fontSize: 12, fontWeight: 600, marginBottom: 6, fontFamily: 'Poppins, sans-serif', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</label>}
      <div style={{ position: 'relative' }}>
        {icon && <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: focused ? C.teal : C.textMuted, fontSize: 16, transition: 'color 0.2s' }}>{icon}</span>}
        <input
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{
            width: '100%',
            background: 'rgba(255,255,255,0.05)',
            border: `1.5px solid ${focused ? C.teal : C.border}`,
            borderRadius: 12,
            padding: `12px ${icon ? '14px 14px 42px' : '14px'}`,
            color: C.text,
            fontSize: 14,
            fontFamily: 'Inter, sans-serif',
            outline: 'none',
            transition: 'all 0.2s ease',
            boxShadow: focused ? `0 0 0 3px rgba(0,245,160,0.1)` : 'none',
            boxSizing: 'border-box',
          }}
        />
      </div>
    </div>
  );
};

const Select = ({ label, value, onChange, options }) => (
  <div style={{ marginBottom: 16 }}>
    {label && <label style={{ display: 'block', color: C.textMuted, fontSize: 12, fontWeight: 600, marginBottom: 6, fontFamily: 'Poppins, sans-serif', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</label>}
    <select
      value={value}
      onChange={onChange}
      style={{
        width: '100%',
        background: 'rgba(255,255,255,0.05)',
        border: `1.5px solid ${C.border}`,
        borderRadius: 12,
        padding: '12px 14px',
        color: C.text,
        fontSize: 14,
        fontFamily: 'Inter, sans-serif',
        outline: 'none',
        cursor: 'pointer',
        boxSizing: 'border-box',
      }}
    >
      {options.map(o => <option key={o.value} value={o.value} style={{ background: C.bg2 }}>{o.label}</option>)}
    </select>
  </div>
);

const StatCard = ({ label, value, sub, color = C.teal, icon }) => (
  <GlassCard hover style={{ padding: '20px 24px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div>
        <div style={{ color: C.textMuted, fontSize: 12, fontFamily: 'Poppins, sans-serif', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>{label}</div>
        <div style={{ color, fontSize: 32, fontWeight: 800, fontFamily: 'Poppins, sans-serif', lineHeight: 1 }}>{value}</div>
        {sub && <div style={{ color: C.textMuted, fontSize: 12, marginTop: 4, fontFamily: 'Inter, sans-serif' }}>{sub}</div>}
      </div>
      {icon && <div style={{ fontSize: 28, opacity: 0.7 }}>{icon}</div>}
    </div>
  </GlassCard>
);

// ─── CIRCULAR RISK GAUGE ────────────────────────────────────────────────────────
const RiskGauge = ({ score, level }) => {
  const r = 80, cx = 100, cy = 100;
  const circumference = 2 * Math.PI * r;
  const progress = Math.min(score, 100) / 100;
  const dashOffset = circumference * (1 - progress);
  const color = severityColor(level);
  const [animated, setAnimated] = useState(false);

  useEffect(() => { setTimeout(() => setAnimated(true), 100); }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <svg width={200} height={200} style={{ filter: `drop-shadow(0 0 20px ${color}66)` }}>
        <defs>
          <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00F5A0" />
            <stop offset="100%" stopColor={color} />
          </linearGradient>
        </defs>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={14} />
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke="url(#gaugeGrad)"
          strokeWidth={14}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={animated ? dashOffset : circumference}
          transform={`rotate(-90 ${cx} ${cy})`}
          style={{ transition: 'stroke-dashoffset 1.5s cubic-bezier(0.4,0,0.2,1)' }}
        />
        <text x={cx} y={cy - 8} textAnchor="middle" fill={color} fontSize={38} fontWeight={800} fontFamily="Poppins,sans-serif">{score}</text>
        <text x={cx} y={cy + 18} textAnchor="middle" fill={C.textMuted} fontSize={13} fontFamily="Poppins,sans-serif">/ 100</text>
      </svg>
      <div style={{
        background: severityBg(level),
        color: severityColor(level),
        border: `1.5px solid ${severityColor(level)}60`,
        padding: '6px 20px', borderRadius: 20, fontSize: 13, fontWeight: 800,
        fontFamily: 'Poppins, sans-serif', letterSpacing: '0.1em', textTransform: 'uppercase',
        marginTop: 8,
      }}>
        {level}
      </div>
    </div>
  );
};

// ─── SIDEBAR ────────────────────────────────────────────────────────────────────
const Sidebar = ({ active, setPage, user, onLogout }) => {
  const isAdmin = user?.role === 'admin';
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '⬡' },
    { id: 'profile', label: 'Profile', icon: '◉' },
    { id: 'leaks', label: 'Leak History', icon: '◈' },
    { id: 'alerts', label: 'Alerts', icon: '◆' },
    ...(isAdmin ? [{ id: 'admin', label: 'Admin Panel', icon: '⬗' }] : []),
  ];

  return (
    <div style={{
      width: 260,
      minHeight: '100vh',
      background: 'rgba(11,18,32,0.95)',
      borderRight: `1px solid ${C.border}`,
      backdropFilter: 'blur(20px)',
      display: 'flex',
      flexDirection: 'column',
      padding: '24px 0',
      position: 'fixed',
      left: 0, top: 0, bottom: 0,
      zIndex: 100,
    }}>
      {/* Logo */}
      <div style={{ padding: '0 24px 32px', borderBottom: `1px solid ${C.border}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 12,
            background: C.grad,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 18, fontWeight: 800, color: '#0B1220',
            boxShadow: C.glow,
          }}>🛡</div>
          <div>
            <div style={{ color: C.text, fontFamily: 'Poppins, sans-serif', fontWeight: 800, fontSize: 13, lineHeight: 1.2 }}>Privacy Risk</div>
            <div style={{ background: C.grad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontFamily: 'Poppins, sans-serif', fontWeight: 800, fontSize: 13, lineHeight: 1.2 }}>Tracker</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '20px 16px' }}>
        {navItems.map((item) => {
          const isActive = active === item.id;
          return (
            <div
              key={item.id}
              onClick={() => setPage(item.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: 14,
                padding: '13px 16px', borderRadius: 14,
                marginBottom: 4, cursor: 'pointer',
                background: isActive ? 'rgba(0,245,160,0.08)' : 'transparent',
                border: isActive ? `1px solid ${C.border}` : '1px solid transparent',
                boxShadow: isActive ? C.glow : 'none',
                transition: 'all 0.2s ease',
              }}
            >
              <span style={{ fontSize: 18, color: isActive ? C.teal : C.textMuted }}>{item.icon}</span>
              <span style={{
                fontFamily: 'Poppins, sans-serif', fontWeight: isActive ? 700 : 500, fontSize: 14,
                background: isActive ? C.grad : 'none',
                color: isActive ? 'transparent' : C.textMuted,
                WebkitBackgroundClip: isActive ? 'text' : 'unset',
                WebkitTextFillColor: isActive ? 'transparent' : C.textMuted,
                transition: 'all 0.2s',
              }}>
                {item.label}
              </span>
            </div>
          );
        })}
      </nav>

      {/* User + Logout */}
      <div style={{ padding: '20px 16px', borderTop: `1px solid ${C.border}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
          <div style={{ width: 38, height: 38, borderRadius: '50%', background: C.grad, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0B1220', fontWeight: 800, fontSize: 14 }}>
            {user?.name?.[0] || 'U'}
          </div>
          <div>
            <div style={{ color: C.text, fontSize: 13, fontWeight: 700, fontFamily: 'Poppins, sans-serif' }}>{user?.name?.split(' ')[0]}</div>
            <div style={{ color: C.textMuted, fontSize: 11 }}>{user?.role === 'admin' ? '⬗ Admin' : '◉ Member'}</div>
          </div>
        </div>
        <GradBtn variant="ghost" size="sm" onClick={onLogout} style={{ width: '100%' }}>
          ⏻ Sign Out
        </GradBtn>
      </div>
    </div>
  );
};

// ─── NAVBAR ─────────────────────────────────────────────────────────────────────
const Navbar = ({ title, user, unreadCount = 0, onAlerts }) => (
  <div style={{
    height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '0 32px',
    borderBottom: `1px solid ${C.border}`,
    background: 'rgba(11,18,32,0.8)',
    backdropFilter: 'blur(20px)',
    position: 'sticky', top: 0, zIndex: 90,
  }}>
    <div>
      <div style={{ color: C.text, fontFamily: 'Poppins, sans-serif', fontWeight: 700, fontSize: 18 }}>{title}</div>
      <div style={{ color: C.textMuted, fontSize: 11, fontFamily: 'Inter, sans-serif' }}>
        {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
      </div>
    </div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      <button onClick={onAlerts} style={{ background: 'rgba(255,255,255,0.05)', border: `1px solid ${C.border}`, borderRadius: 12, padding: '8px 14px', cursor: 'pointer', color: C.text, position: 'relative', fontSize: 18 }}>
        🔔
        {unreadCount > 0 && (
          <span style={{ position: 'absolute', top: -4, right: -4, background: C.critical, color: '#fff', borderRadius: '50%', width: 18, height: 18, fontSize: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>{unreadCount}</span>
        )}
      </button>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 36, height: 36, borderRadius: '50%', background: C.grad, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0B1220', fontWeight: 800, fontSize: 14, boxShadow: C.glow }}>
          {user?.name?.[0] || 'U'}
        </div>
        <div>
          <div style={{ color: C.text, fontSize: 13, fontWeight: 600, fontFamily: 'Poppins, sans-serif' }}>{user?.name}</div>
          <div style={{ color: C.textMuted, fontSize: 11 }}>{user?.email}</div>
        </div>
      </div>
    </div>
  </div>
);

// ─── LOGIN PAGE ──────────────────────────────────────────────────────────────────
const LoginPage = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!email || !password) { setError('Please fill in all fields'); return; }
    setLoading(true); setError('');
    try {
      // Demo login - in production use API
      await new Promise(r => setTimeout(r, 800));
      const demoUser = isAdmin
        ? (email === 'admin@privacytracker.com' && password === 'Admin@123' ? MOCK_ADMIN : null)
        : (email === 'arjun.sharma@gmail.com' && password === 'User@123' ? MOCK_USER : null);

      if (!demoUser) {
        setError('Invalid credentials. Use demo credentials below.');
        setLoading(false); return;
      }
      onLogin(demoUser, 'demo_token_' + Date.now());
    } catch (e) {
      setError('Login failed. Please try again.');
    }
    setLoading(false);
  };

  const fillDemo = () => {
    if (isAdmin) { setEmail('admin@privacytracker.com'); setPassword('Admin@123'); }
    else { setEmail('arjun.sharma@gmail.com'); setPassword('User@123'); }
  };

  return (
    <div style={{
      minHeight: '100vh', background: C.bg,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      position: 'relative', overflow: 'hidden',
      fontFamily: 'Inter, sans-serif',
    }}>
      {/* Floating blobs */}
      {[
        { top: '-10%', left: '-10%', w: 400, h: 400, color: 'rgba(0,245,160,0.08)' },
        { top: '60%', right: '-5%', w: 300, h: 300, color: 'rgba(0,217,245,0.08)' },
        { top: '30%', left: '40%', w: 200, h: 200, color: 'rgba(0,245,160,0.05)' },
      ].map((b, i) => (
        <div key={i} style={{
          position: 'absolute', width: b.w, height: b.h, borderRadius: '50%',
          background: b.color, filter: 'blur(60px)',
          top: b.top, left: b.left, right: b.right, bottom: b.bottom,
          animation: `float${i} ${6 + i * 2}s ease-in-out infinite alternate`,
        }} />
      ))}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700;800&family=Inter:wght@400;500;600&display=swap');
        @keyframes fadeIn { from { opacity:0; transform:translateY(20px) } to { opacity:1; transform:translateY(0) } }
        * { box-sizing: border-box; }
        input { box-sizing: border-box !important; }
        ::-webkit-scrollbar { width: 6px } ::-webkit-scrollbar-track { background: ${C.bg2} } ::-webkit-scrollbar-thumb { background: rgba(0,245,160,0.3); border-radius:3px }
        input::placeholder { color: rgba(148,163,184,0.5) }
        select option { background: #111827; color: #E2E8F0 }
      `}</style>

      <div style={{ animation: 'fadeIn 0.6s ease', width: '100%', maxWidth: 440, margin: '0 20px', position: 'relative', zIndex: 10 }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🛡️</div>
          <h1 style={{ fontFamily: 'Poppins, sans-serif', fontWeight: 800, fontSize: 28, color: C.text, margin: '0 0 4px' }}>Privacy Risk</h1>
          <div style={{ background: C.grad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontFamily: 'Poppins, sans-serif', fontWeight: 800, fontSize: 28 }}>Tracker</div>
          <div style={{ color: C.textMuted, fontSize: 14, marginTop: 8 }}>Monitor · Detect · Protect</div>
        </div>

        <GlassCard style={{ padding: 36 }}>
          {/* Toggle */}
          <div style={{ display: 'flex', background: 'rgba(255,255,255,0.04)', borderRadius: 12, padding: 4, marginBottom: 28 }}>
            {['User Login', 'Admin Login'].map((label, i) => (
              <button key={i} onClick={() => { setIsAdmin(i === 1); setError(''); }}
                style={{
                  flex: 1, padding: '10px', border: 'none', borderRadius: 10, cursor: 'pointer',
                  background: isAdmin === (i === 1) ? C.grad : 'transparent',
                  color: isAdmin === (i === 1) ? '#0B1220' : C.textMuted,
                  fontFamily: 'Poppins, sans-serif', fontWeight: 700, fontSize: 13,
                  transition: 'all 0.3s ease',
                }}>
                {i === 0 ? '◉ ' : '⬗ '}{label}
              </button>
            ))}
          </div>

          <Input label="Email Address" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" icon="✉" />
          <Input label="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" icon="🔒" />

          {error && (
            <div style={{ background: 'rgba(255,77,79,0.1)', border: '1px solid rgba(255,77,79,0.3)', borderRadius: 10, padding: '10px 14px', color: C.critical, fontSize: 13, marginBottom: 16 }}>
              ⚠️ {error}
            </div>
          )}

          <GradBtn onClick={handleLogin} disabled={loading} style={{ width: '100%', marginTop: 4 }} size="lg">
            {loading ? '⟳ Signing In...' : `${isAdmin ? '⬗' : '◉'} Sign In`}
          </GradBtn>

          <div style={{ textAlign: 'center', marginTop: 20 }}>
            <button onClick={fillDemo} style={{ background: 'none', border: `1px dashed ${C.border}`, borderRadius: 8, color: C.teal, fontSize: 12, cursor: 'pointer', padding: '6px 14px', fontFamily: 'Poppins, sans-serif' }}>
              ⚡ Fill Demo Credentials
            </button>
          </div>

          <div style={{ marginTop: 20, padding: 14, background: 'rgba(0,245,160,0.04)', borderRadius: 10, border: `1px solid ${C.border}`, fontSize: 11, color: C.textMuted, lineHeight: 1.7 }}>
            <strong style={{ color: C.teal }}>Demo Credentials:</strong><br />
            👤 User: arjun.sharma@gmail.com / User@123<br />
            ⬗ Admin: admin@privacytracker.com / Admin@123
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

// ─── DASHBOARD PAGE ──────────────────────────────────────────────────────────────
const DashboardPage = ({ user }) => {
  const [data, setData] = useState(null);

  useEffect(() => {
    setTimeout(() => {
      setData({
        user: MOCK_USER,
        riskScore: MOCK_RISK,
        recentLeaks: MOCK_LEAKS.slice(0, 5),
        recentAlerts: MOCK_ALERTS.slice(0, 5),
        riskTrend: MOCK_TREND,
      });
    }, 400);
  }, []);

  if (!data) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400, color: C.textMuted }}>⟳ Loading dashboard...</div>;

  const { riskScore, recentLeaks, recentAlerts, riskTrend } = data;

  return (
    <div>
      <style>{`@keyframes slideIn { from { opacity:0; transform:translateX(-10px) } to { opacity:1; transform:translateX(0) } }`}</style>

      {/* Top Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 20, marginBottom: 24 }}>
        <StatCard label="Risk Score" value={riskScore.score} sub={`Level: ${riskScore.risk_level}`} color={severityColor(riskScore.risk_level)} icon="⚡" />
        <StatCard label="Total Leaks" value={riskScore.leak_count} sub="Across all breaches" color={C.cyan} icon="◈" />
        <StatCard label="Critical Leaks" value={MOCK_LEAKS.filter(l => l.severity === 'Critical').length} sub="Immediate action needed" color={C.critical} icon="🚨" />
        <StatCard label="Pending Alerts" value={MOCK_ALERTS.filter(a => a.status === 'Pending').length} sub="Unread notifications" color={C.medium} icon="◆" />
      </div>

      {/* Hero row: Gauge + Trend */}
      <div style={{ display: 'grid', gridTemplateColumns: '340px 1fr', gap: 20, marginBottom: 24 }}>
        {/* Risk Gauge */}
        <GlassCard style={{ padding: 32, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ color: C.text, fontFamily: 'Poppins, sans-serif', fontWeight: 700, fontSize: 16, marginBottom: 20, alignSelf: 'flex-start' }}>Risk Score</div>
          <RiskGauge score={riskScore.score} level={riskScore.risk_level} />
          <div style={{ marginTop: 20, width: '100%' }}>
            {[
              { label: 'Leaks Detected', value: riskScore.leak_count },
              { label: 'Last Updated', value: fmtDate(riskScore.last_updated) },
              { label: 'Critical Data', value: JSON.parse(riskScore.critical_data_exposed || '[]').join(', ') || 'None' },
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: i < 2 ? `1px solid ${C.border}` : 'none' }}>
                <span style={{ color: C.textMuted, fontSize: 12, fontFamily: 'Inter, sans-serif' }}>{item.label}</span>
                <span style={{ color: C.text, fontSize: 12, fontWeight: 600 }}>{item.value}</span>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Trend Chart */}
        <GlassCard style={{ padding: 28 }}>
          <div style={{ color: C.text, fontFamily: 'Poppins, sans-serif', fontWeight: 700, fontSize: 16, marginBottom: 20 }}>Risk Score Trend</div>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={riskTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="riskGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#00F5A0" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#00F5A0" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="label" tick={{ fill: C.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: C.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 100]} />
              <Tooltip contentStyle={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, color: C.text }} />
              <Area type="monotone" dataKey="score" stroke={C.teal} strokeWidth={2.5} fill="url(#riskGrad)" dot={{ fill: C.teal, r: 4, strokeWidth: 0 }} activeDot={{ r: 6, fill: C.teal, filter: `drop-shadow(0 0 6px ${C.teal})` }} />
            </AreaChart>
          </ResponsiveContainer>
        </GlassCard>
      </div>

      {/* Bottom row: Recent Leaks + Recent Alerts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Recent Leaks */}
        <GlassCard style={{ padding: 24 }}>
          <div style={{ color: C.text, fontFamily: 'Poppins, sans-serif', fontWeight: 700, fontSize: 16, marginBottom: 16 }}>Recent Leaks</div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>{['Date', 'Type', 'Severity', 'Source'].map(h => (
                  <th key={h} style={{ color: C.textMuted, fontSize: 11, fontWeight: 600, textAlign: 'left', padding: '6px 8px', borderBottom: `1px solid ${C.border}`, fontFamily: 'Poppins, sans-serif', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
                ))}</tr>
              </thead>
              <tbody>
                {recentLeaks.map((leak, i) => (
                  <tr key={leak.log_id} style={{ animation: `slideIn 0.4s ease ${i * 0.08}s both` }}>
                    <td style={{ padding: '10px 8px', color: C.textMuted, fontSize: 12, borderBottom: `1px solid rgba(255,255,255,0.03)` }}>{fmtDate(leak.date_detected)}</td>
                    <td style={{ padding: '10px 8px', color: C.text, fontSize: 12, borderBottom: `1px solid rgba(255,255,255,0.03)`, fontWeight: 600 }}>{leak.data_type}</td>
                    <td style={{ padding: '10px 8px', borderBottom: `1px solid rgba(255,255,255,0.03)` }}><Badge severity={leak.severity} /></td>
                    <td style={{ padding: '10px 8px', color: C.textMuted, fontSize: 11, borderBottom: `1px solid rgba(255,255,255,0.03)` }}>{leak.breach?.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>

        {/* Recent Alerts */}
        <GlassCard style={{ padding: 24 }}>
          <div style={{ color: C.text, fontFamily: 'Poppins, sans-serif', fontWeight: 700, fontSize: 16, marginBottom: 16 }}>Recent Alerts</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {recentAlerts.slice(0, 4).map((alert, i) => (
              <div key={alert.alert_id} style={{
                padding: '12px 14px', borderRadius: 12,
                background: 'rgba(255,255,255,0.03)',
                borderLeft: `3px solid ${alertTypeColor(alert.alert_type)}`,
                opacity: alert.status === 'Read' ? 0.6 : 1,
                animation: `slideIn 0.4s ease ${i * 0.08}s both`,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <Badge label={alert.alert_type} severity={alert.alert_type === 'New Leak' ? 'Critical' : alert.alert_type === 'Risk Update' ? 'High' : 'Low'} />
                  <span style={{ color: C.textMuted, fontSize: 11 }}>{timeAgo(alert.date)}</span>
                </div>
                <div style={{ color: C.text, fontSize: 12, lineHeight: 1.5, fontFamily: 'Inter, sans-serif' }}>{alert.message.substring(0, 90)}...</div>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

// ─── PROFILE PAGE ────────────────────────────────────────────────────────────────
const ProfilePage = ({ user }) => {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', pan: user?.pan || '' });
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setEditing(false);
    setTimeout(() => setSaved(false), 3000);
  };

  const totalLeaks = MOCK_LEAKS.length;
  const criticalLeaks = MOCK_LEAKS.filter(l => l.severity === 'Critical').length;

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      {saved && (
        <div style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: 12, padding: '12px 20px', color: C.low, marginBottom: 20, fontFamily: 'Poppins, sans-serif', fontWeight: 600 }}>
          ✅ Profile updated successfully
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* Profile Card */}
        <GlassCard style={{ padding: 32 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 28 }}>
            <div style={{
              width: 80, height: 80, borderRadius: '50%', background: C.grad,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 32, color: '#0B1220', fontWeight: 800, fontFamily: 'Poppins, sans-serif',
              boxShadow: C.glowStrong,
            }}>
              {user?.name?.[0] || 'U'}
            </div>
            <div>
              <div style={{ color: C.text, fontFamily: 'Poppins, sans-serif', fontWeight: 800, fontSize: 22 }}>{user?.name}</div>
              <div style={{ color: C.textMuted, fontSize: 13, marginTop: 2 }}>{user?.email}</div>
              <div style={{ marginTop: 8 }}><Badge label={user?.role === 'admin' ? 'Administrator' : 'Member'} severity="Low" /></div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {editing ? (
              <>
                <Input label="Full Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Your full name" />
                <Input label="Phone" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="Phone number" />
                <Input label="PAN" value={form.pan} onChange={e => setForm({ ...form, pan: e.target.value })} placeholder="PAN number" />
                <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                  <GradBtn onClick={handleSave}>Save Changes</GradBtn>
                  <GradBtn variant="ghost" onClick={() => setEditing(false)}>Cancel</GradBtn>
                </div>
              </>
            ) : (
              <>
                {[
                  { label: 'Member ID', value: user?.member_id, icon: '◈' },
                  { label: 'Email', value: user?.email, icon: '✉' },
                  { label: 'Phone', value: form.phone || '—', icon: '📱' },
                  { label: 'PAN', value: form.pan || '—', icon: '◉' },
                ].map((item, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: i < 3 ? `1px solid ${C.border}` : 'none' }}>
                    <span style={{ color: C.teal, fontSize: 16, width: 20 }}>{item.icon}</span>
                    <div>
                      <div style={{ color: C.textMuted, fontSize: 11, fontFamily: 'Poppins, sans-serif', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{item.label}</div>
                      <div style={{ color: C.text, fontSize: 14, fontWeight: 600, fontFamily: 'Inter, sans-serif' }}>{item.value}</div>
                    </div>
                  </div>
                ))}
                <GradBtn onClick={() => setEditing(true)} style={{ marginTop: 8 }}>✎ Edit Profile</GradBtn>
              </>
            )}
          </div>
        </GlassCard>

        {/* Stats */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {[
            { label: 'Total Leaks Detected', value: totalLeaks, color: C.cyan, icon: '◈', sub: 'Across all data sources' },
            { label: 'Critical Leaks', value: criticalLeaks, color: C.critical, icon: '🚨', sub: 'Requires immediate action' },
            { label: 'Current Risk Score', value: MOCK_RISK.score, color: severityColor(MOCK_RISK.risk_level), icon: '⚡', sub: `Level: ${MOCK_RISK.risk_level}` },
            { label: 'Pending Alerts', value: MOCK_ALERTS.filter(a => a.status === 'Pending').length, color: C.medium, icon: '◆', sub: 'Unread notifications' },
          ].map((stat, i) => (
            <GlassCard key={i} hover style={{ padding: '20px 24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ color: C.textMuted, fontSize: 12, fontFamily: 'Poppins, sans-serif', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>{stat.label}</div>
                  <div style={{ color: stat.color, fontSize: 36, fontWeight: 800, fontFamily: 'Poppins, sans-serif', lineHeight: 1 }}>{stat.value}</div>
                  <div style={{ color: C.textMuted, fontSize: 11, marginTop: 2 }}>{stat.sub}</div>
                </div>
                <div style={{ fontSize: 32, opacity: 0.5 }}>{stat.icon}</div>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    </div>
  );
};

// ─── LEAK HISTORY PAGE ────────────────────────────────────────────────────────────
const LeakHistoryPage = () => {
  const [search, setSearch] = useState('');
  const [filterSeverity, setFilterSeverity] = useState('');
  const [filterType, setFilterType] = useState('');
  const [page, setPage] = useState(1);
  const PER_PAGE = 4;

  const filtered = MOCK_LEAKS.filter(l => {
    const matchSearch = !search || l.breach?.source?.toLowerCase().includes(search.toLowerCase()) || l.data_type.toLowerCase().includes(search.toLowerCase()) || l.notes?.toLowerCase().includes(search.toLowerCase());
    const matchSev = !filterSeverity || l.severity === filterSeverity;
    const matchType = !filterType || l.data_type === filterType;
    return matchSearch && matchSev && matchType;
  });

  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const totalPages = Math.ceil(filtered.length / PER_PAGE);

  return (
    <div>
      {/* Filters */}
      <GlassCard style={{ padding: 20, marginBottom: 20 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto auto auto', gap: 16, alignItems: 'end' }}>
          <Input placeholder="Search by source, type, notes..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} icon="🔍" />
          <Select value={filterSeverity} onChange={e => { setFilterSeverity(e.target.value); setPage(1); }} options={[{ value: '', label: 'All Severities' }, { value: 'Critical', label: '🚨 Critical' }, { value: 'High', label: '🔴 High' }, { value: 'Medium', label: '🟡 Medium' }, { value: 'Low', label: '🟢 Low' }]} />
          <Select value={filterType} onChange={e => { setFilterType(e.target.value); setPage(1); }} options={[{ value: '', label: 'All Types' }, ...['Email', 'Phone', 'Password', 'Aadhaar', 'PAN', 'Photo', 'Multiple'].map(t => ({ value: t, label: t }))]} />
          {(search || filterSeverity || filterType) && (
            <GradBtn variant="ghost" size="sm" onClick={() => { setSearch(''); setFilterSeverity(''); setFilterType(''); setPage(1); }}>✕ Clear</GradBtn>
          )}
        </div>
      </GlassCard>

      <GlassCard style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '20px 24px', borderBottom: `1px solid ${C.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ color: C.text, fontFamily: 'Poppins, sans-serif', fontWeight: 700 }}>Leak History</div>
          <div style={{ color: C.textMuted, fontSize: 13 }}>{filtered.length} records found</div>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.02)' }}>
                {['#', 'Date Detected', 'Data Type', 'Severity', 'Source', 'Year', 'Notes'].map(h => (
                  <th key={h} style={{ color: C.textMuted, fontSize: 11, fontWeight: 700, textAlign: 'left', padding: '12px 16px', borderBottom: `1px solid ${C.border}`, fontFamily: 'Poppins, sans-serif', textTransform: 'uppercase', letterSpacing: '0.05em', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40, color: C.textMuted }}>No records found</td></tr>
              ) : paginated.map((leak, i) => (
                <tr key={leak.log_id} style={{ transition: 'background 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,245,160,0.03)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '14px 16px', color: C.textMuted, fontSize: 12, borderBottom: `1px solid rgba(255,255,255,0.03)` }}>{(page - 1) * PER_PAGE + i + 1}</td>
                  <td style={{ padding: '14px 16px', color: C.textMuted, fontSize: 12, borderBottom: `1px solid rgba(255,255,255,0.03)`, whiteSpace: 'nowrap' }}>{fmtDate(leak.date_detected)}<br /><span style={{ fontSize: 10 }}>{fmtTime(leak.date_detected)}</span></td>
                  <td style={{ padding: '14px 16px', color: C.text, fontSize: 13, borderBottom: `1px solid rgba(255,255,255,0.03)`, fontWeight: 700 }}>{leak.data_type}</td>
                  <td style={{ padding: '14px 16px', borderBottom: `1px solid rgba(255,255,255,0.03)` }}><Badge severity={leak.severity} /></td>
                  <td style={{ padding: '14px 16px', color: C.text, fontSize: 12, borderBottom: `1px solid rgba(255,255,255,0.03)` }}>{leak.breach?.source}</td>
                  <td style={{ padding: '14px 16px', color: C.textMuted, fontSize: 12, borderBottom: `1px solid rgba(255,255,255,0.03)` }}>{leak.breach?.breach_year}</td>
                  <td style={{ padding: '14px 16px', color: C.textMuted, fontSize: 12, borderBottom: `1px solid rgba(255,255,255,0.03)`, maxWidth: 200 }}>{leak.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ padding: '16px 24px', borderTop: `1px solid ${C.border}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ color: C.textMuted, fontSize: 13 }}>Page {page} of {totalPages}</div>
            <div style={{ display: 'flex', gap: 8 }}>
              <GradBtn variant="ghost" size="sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>← Prev</GradBtn>
              <GradBtn variant="ghost" size="sm" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>Next →</GradBtn>
            </div>
          </div>
        )}
      </GlassCard>
    </div>
  );
};

// ─── ALERTS PAGE ──────────────────────────────────────────────────────────────────
const AlertsPage = ({ user }) => {
  const [alerts, setAlerts] = useState(MOCK_ALERTS);
  const [filter, setFilter] = useState('');

  const markRead = (id) => setAlerts(prev => prev.map(a => a.alert_id === id ? { ...a, status: 'Read' } : a));
  const dismiss = (id) => setAlerts(prev => prev.map(a => a.alert_id === id ? { ...a, status: 'Dismissed' } : a));
  const markAll = () => setAlerts(prev => prev.map(a => ({ ...a, status: 'Read' })));

  const filtered = filter ? alerts.filter(a => a.status === filter || a.alert_type === filter) : alerts;
  const unread = alerts.filter(a => a.status === 'Pending').length;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div style={{ color: C.textMuted, fontSize: 14 }}>{unread} unread alerts</div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <Select value={filter} onChange={e => setFilter(e.target.value)} options={[
            { value: '', label: 'All Alerts' },
            { value: 'Pending', label: '⏳ Pending' },
            { value: 'Read', label: '✓ Read' },
            { value: 'New Leak', label: '🔴 New Leak' },
            { value: 'Risk Update', label: '⚠️ Risk Update' },
            { value: 'System', label: 'ℹ System' },
          ]} />
          {unread > 0 && <GradBtn size="sm" onClick={markAll}>✓ Mark All Read</GradBtn>}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {filtered.map((alert, i) => (
          <GlassCard key={alert.alert_id} style={{
            padding: '18px 20px',
            borderLeft: `4px solid ${alertTypeColor(alert.alert_type)}`,
            opacity: alert.status === 'Dismissed' ? 0.4 : 1,
            boxShadow: alert.status === 'Pending' && alert.alert_type === 'New Leak' ? `0 0 20px ${C.critical}20` : 'none',
            animation: `slideIn 0.3s ease ${i * 0.06}s both`,
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8, flexWrap: 'wrap' }}>
                  <Badge label={alert.alert_type} severity={alert.alert_type === 'New Leak' ? 'Critical' : alert.alert_type === 'Risk Update' ? 'High' : 'Low'} />
                  <span style={{ color: statusColor(alert.status), fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', fontFamily: 'Poppins, sans-serif' }}>● {alert.status}</span>
                  <span style={{ color: C.textMuted, fontSize: 11, marginLeft: 'auto' }}>{fmtDate(alert.date)} · {fmtTime(alert.date)}</span>
                </div>
                <div style={{ color: C.text, fontSize: 14, lineHeight: 1.6, fontFamily: 'Inter, sans-serif' }}>{alert.message}</div>
              </div>
              {alert.status !== 'Dismissed' && (
                <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                  {alert.status === 'Pending' && <GradBtn size="sm" onClick={() => markRead(alert.alert_id)}>✓ Read</GradBtn>}
                  <GradBtn variant="ghost" size="sm" onClick={() => dismiss(alert.alert_id)}>✕</GradBtn>
                </div>
              )}
            </div>
          </GlassCard>
        ))}

        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: 60, color: C.textMuted }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>◆</div>
            <div style={{ fontFamily: 'Poppins, sans-serif' }}>No alerts found</div>
          </div>
        )}
      </div>
    </div>
  );
};

// ─── ADMIN PANEL ──────────────────────────────────────────────────────────────────
const AdminPanel = () => {
  const [tab, setTab] = useState('analytics');
  const [breachForm, setBreachForm] = useState({ source: '', breach_year: '', record_count: '', description: '', leaked_email: '', leaked_phone: '' });
  const [leakForm, setLeakForm] = useState({ user_id: '', data_type: 'Email', severity: 'Medium', notes: '' });
  const [submitted, setSubmitted] = useState('');
  const [users, setUsers] = useState(MOCK_ADMIN_USERS);

  const submitBreach = () => {
    if (!breachForm.source) return;
    setSubmitted('breach');
    setBreachForm({ source: '', breach_year: '', record_count: '', description: '', leaked_email: '', leaked_phone: '' });
    setTimeout(() => setSubmitted(''), 3000);
  };

  const submitLeak = () => {
    if (!leakForm.user_id) return;
    setSubmitted('leak');
    setTimeout(() => setSubmitted(''), 3000);
  };

  const toggleUser = (id) => setUsers(prev => prev.map(u => u.user_id === id ? { ...u, is_active: !u.is_active } : u));

  const PIE_COLORS = [C.critical, C.high, C.medium, C.low];

  const tabs = [
    { id: 'analytics', label: '📊 Analytics' },
    { id: 'users', label: '👥 Users' },
    { id: 'leaks', label: '◈ All Leaks' },
    { id: 'add-breach', label: '+ Add Breach' },
    { id: 'add-leak', label: '+ Add Leak' },
  ];

  return (
    <div>
      {/* Tab nav */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            background: tab === t.id ? C.grad : 'rgba(255,255,255,0.05)',
            border: `1px solid ${tab === t.id ? 'transparent' : C.border}`,
            color: tab === t.id ? '#0B1220' : C.textMuted,
            padding: '10px 18px', borderRadius: 12, cursor: 'pointer',
            fontFamily: 'Poppins, sans-serif', fontWeight: 700, fontSize: 13,
            transition: 'all 0.2s',
          }}>{t.label}</button>
        ))}
      </div>

      {/* ANALYTICS TAB */}
      {tab === 'analytics' && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 24 }}>
            <StatCard label="Total Users" value={MOCK_ANALYTICS.overview.totalUsers} color={C.cyan} icon="👥" />
            <StatCard label="Total Leaks" value={MOCK_ANALYTICS.overview.totalLeaks} color={C.medium} icon="◈" />
            <StatCard label="Critical Leaks" value={MOCK_ANALYTICS.overview.criticalLeaks} color={C.critical} icon="🚨" />
            <StatCard label="Pending Alerts" value={MOCK_ANALYTICS.overview.pendingAlerts} color={C.high} icon="◆" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <GlassCard style={{ padding: 24 }}>
              <div style={{ color: C.text, fontFamily: 'Poppins, sans-serif', fontWeight: 700, marginBottom: 16 }}>Risk Distribution</div>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={MOCK_ANALYTICS.riskDistribution.map(r => ({ name: r.risk_level, value: parseInt(r.count) }))} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4} dataKey="value">
                    {MOCK_ANALYTICS.riskDistribution.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, color: C.text }} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
                {MOCK_ANALYTICS.riskDistribution.map((r, i) => (
                  <div key={r.risk_level} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: C.textMuted }}>
                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: PIE_COLORS[i] }} />
                    {r.risk_level} ({r.count})
                  </div>
                ))}
              </div>
            </GlassCard>
            <GlassCard style={{ padding: 24 }}>
              <div style={{ color: C.text, fontFamily: 'Poppins, sans-serif', fontWeight: 700, marginBottom: 16 }}>Leaks by Data Type</div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={MOCK_ANALYTICS.leaksByType.map(l => ({ name: l.data_type, count: parseInt(l.count) }))} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="name" tick={{ fill: C.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: C.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, color: C.text }} />
                  <Bar dataKey="count" fill="url(#barGrad)" radius={[6, 6, 0, 0]}>
                    <defs>
                      <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={C.teal} />
                        <stop offset="100%" stopColor={C.cyan} />
                      </linearGradient>
                    </defs>
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </GlassCard>
          </div>
        </div>
      )}

      {/* USERS TAB */}
      {tab === 'users' && (
        <GlassCard style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '20px 24px', borderBottom: `1px solid ${C.border}` }}>
            <div style={{ color: C.text, fontFamily: 'Poppins, sans-serif', fontWeight: 700 }}>All Users ({users.length})</div>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.02)' }}>
                {['Member ID', 'Name', 'Email', 'Risk Level', 'Score', 'Leaks', 'Status', 'Action'].map(h => (
                  <th key={h} style={{ color: C.textMuted, fontSize: 11, fontWeight: 700, textAlign: 'left', padding: '12px 16px', borderBottom: `1px solid ${C.border}`, fontFamily: 'Poppins, sans-serif', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.user_id}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,245,160,0.02)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '14px 16px', color: C.textMuted, fontSize: 11, borderBottom: `1px solid rgba(255,255,255,0.03)` }}>{u.member_id}</td>
                  <td style={{ padding: '14px 16px', color: C.text, fontSize: 13, fontWeight: 600, borderBottom: `1px solid rgba(255,255,255,0.03)` }}>{u.name}</td>
                  <td style={{ padding: '14px 16px', color: C.textMuted, fontSize: 12, borderBottom: `1px solid rgba(255,255,255,0.03)` }}>{u.email}</td>
                  <td style={{ padding: '14px 16px', borderBottom: `1px solid rgba(255,255,255,0.03)` }}><Badge severity={u.riskScore?.risk_level} /></td>
                  <td style={{ padding: '14px 16px', color: severityColor(u.riskScore?.risk_level), fontSize: 16, fontWeight: 800, fontFamily: 'Poppins, sans-serif', borderBottom: `1px solid rgba(255,255,255,0.03)` }}>{u.riskScore?.score}</td>
                  <td style={{ padding: '14px 16px', color: C.text, fontSize: 13, fontWeight: 600, borderBottom: `1px solid rgba(255,255,255,0.03)` }}>{u.riskScore?.leak_count}</td>
                  <td style={{ padding: '14px 16px', borderBottom: `1px solid rgba(255,255,255,0.03)` }}>
                    <span style={{ color: u.is_active ? C.low : C.critical, fontSize: 12, fontWeight: 600 }}>● {u.is_active ? 'Active' : 'Inactive'}</span>
                  </td>
                  <td style={{ padding: '14px 16px', borderBottom: `1px solid rgba(255,255,255,0.03)` }}>
                    <GradBtn size="sm" variant={u.is_active ? 'danger' : 'primary'} onClick={() => toggleUser(u.user_id)}>
                      {u.is_active ? 'Deactivate' : 'Activate'}
                    </GradBtn>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </GlassCard>
      )}

      {/* ALL LEAKS TAB */}
      {tab === 'leaks' && (
        <GlassCard style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '20px 24px', borderBottom: `1px solid ${C.border}` }}>
            <div style={{ color: C.text, fontFamily: 'Poppins, sans-serif', fontWeight: 700 }}>All System Leaks</div>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.02)' }}>
                {['Date', 'User', 'Data Type', 'Severity', 'Source', 'Notes'].map(h => (
                  <th key={h} style={{ color: C.textMuted, fontSize: 11, fontWeight: 700, textAlign: 'left', padding: '12px 16px', borderBottom: `1px solid ${C.border}`, fontFamily: 'Poppins, sans-serif', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MOCK_LEAKS.map(leak => (
                <tr key={leak.log_id}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,245,160,0.02)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '14px 16px', color: C.textMuted, fontSize: 12, borderBottom: `1px solid rgba(255,255,255,0.03)`, whiteSpace: 'nowrap' }}>{fmtDate(leak.date_detected)}</td>
                  <td style={{ padding: '14px 16px', color: C.text, fontSize: 12, fontWeight: 600, borderBottom: `1px solid rgba(255,255,255,0.03)` }}>
                    {MOCK_ADMIN_USERS.find(u => u.user_id === 1)?.name || 'Arjun Sharma'}
                  </td>
                  <td style={{ padding: '14px 16px', color: C.text, fontSize: 13, fontWeight: 700, borderBottom: `1px solid rgba(255,255,255,0.03)` }}>{leak.data_type}</td>
                  <td style={{ padding: '14px 16px', borderBottom: `1px solid rgba(255,255,255,0.03)` }}><Badge severity={leak.severity} /></td>
                  <td style={{ padding: '14px 16px', color: C.textMuted, fontSize: 12, borderBottom: `1px solid rgba(255,255,255,0.03)` }}>{leak.breach?.source}</td>
                  <td style={{ padding: '14px 16px', color: C.textMuted, fontSize: 12, borderBottom: `1px solid rgba(255,255,255,0.03)`, maxWidth: 200 }}>{leak.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </GlassCard>
      )}

      {/* ADD BREACH TAB */}
      {tab === 'add-breach' && (
        <div style={{ maxWidth: 600 }}>
          <GlassCard style={{ padding: 32 }}>
            <div style={{ color: C.text, fontFamily: 'Poppins, sans-serif', fontWeight: 700, fontSize: 18, marginBottom: 24 }}>+ Add New Breach Database Entry</div>
            {submitted === 'breach' && (
              <div style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: 12, padding: '12px 16px', color: C.low, marginBottom: 20, fontFamily: 'Poppins, sans-serif', fontWeight: 600 }}>
                ✅ Breach added successfully!
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div style={{ gridColumn: '1/-1' }}>
                <Input label="Source Name *" value={breachForm.source} onChange={e => setBreachForm({ ...breachForm, source: e.target.value })} placeholder="e.g. LinkedIn 2021" icon="◈" />
              </div>
              <Input label="Breach Year" value={breachForm.breach_year} onChange={e => setBreachForm({ ...breachForm, breach_year: e.target.value })} placeholder="2021" />
              <Input label="Record Count" value={breachForm.record_count} onChange={e => setBreachForm({ ...breachForm, record_count: e.target.value })} placeholder="700000000" />
              <Input label="Leaked Email (sample)" value={breachForm.leaked_email} onChange={e => setBreachForm({ ...breachForm, leaked_email: e.target.value })} placeholder="test@example.com" />
              <Input label="Leaked Phone (sample)" value={breachForm.leaked_phone} onChange={e => setBreachForm({ ...breachForm, leaked_phone: e.target.value })} placeholder="9876543210" />
              <div style={{ gridColumn: '1/-1' }}>
                <label style={{ display: 'block', color: C.textMuted, fontSize: 12, fontWeight: 600, marginBottom: 6, fontFamily: 'Poppins, sans-serif', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Description</label>
                <textarea
                  value={breachForm.description}
                  onChange={e => setBreachForm({ ...breachForm, description: e.target.value })}
                  placeholder="Describe the breach..."
                  rows={3}
                  style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: `1.5px solid ${C.border}`, borderRadius: 12, padding: '12px 14px', color: C.text, fontSize: 14, fontFamily: 'Inter, sans-serif', outline: 'none', resize: 'vertical', boxSizing: 'border-box' }}
                />
              </div>
            </div>
            <div style={{ marginTop: 20 }}>
              <GradBtn onClick={submitBreach} size="lg">+ Add Breach Entry</GradBtn>
            </div>
          </GlassCard>
        </div>
      )}

      {/* ADD LEAK TAB */}
      {tab === 'add-leak' && (
        <div style={{ maxWidth: 600 }}>
          <GlassCard style={{ padding: 32 }}>
            <div style={{ color: C.text, fontFamily: 'Poppins, sans-serif', fontWeight: 700, fontSize: 18, marginBottom: 24 }}>+ Add New Leak for User</div>
            {submitted === 'leak' && (
              <div style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: 12, padding: '12px 16px', color: C.low, marginBottom: 20, fontFamily: 'Poppins, sans-serif', fontWeight: 600 }}>
                ✅ Leak added! Risk score & alert updated automatically.
              </div>
            )}
            <div style={{ background: 'rgba(0,217,245,0.06)', border: `1px solid rgba(0,217,245,0.2)`, borderRadius: 12, padding: '12px 16px', marginBottom: 20, fontSize: 13, color: C.info, fontFamily: 'Inter, sans-serif' }}>
              ℹ️ Adding a leak will automatically: update the user's risk score and create a new alert (all in a single transaction).
            </div>
            <Select label="Select User" value={leakForm.user_id} onChange={e => setLeakForm({ ...leakForm, user_id: e.target.value })} options={[
              { value: '', label: '— Choose a user —' },
              ...MOCK_ADMIN_USERS.map(u => ({ value: u.user_id, label: `${u.name} (${u.email})` }))
            ]} />
            <Select label="Data Type" value={leakForm.data_type} onChange={e => setLeakForm({ ...leakForm, data_type: e.target.value })} options={['Email', 'Phone', 'Password', 'Aadhaar', 'PAN', 'Photo', 'Multiple'].map(t => ({ value: t, label: t }))} />
            <Select label="Severity" value={leakForm.severity} onChange={e => setLeakForm({ ...leakForm, severity: e.target.value })} options={[
              { value: 'Low', label: '🟢 Low (+5 pts)' },
              { value: 'Medium', label: '🟡 Medium (+10 pts)' },
              { value: 'High', label: '🔴 High (+20 pts)' },
              { value: 'Critical', label: '🚨 Critical (+40 pts)' },
            ]} />
            <div>
              <label style={{ display: 'block', color: C.textMuted, fontSize: 12, fontWeight: 600, marginBottom: 6, fontFamily: 'Poppins, sans-serif', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Notes</label>
              <textarea
                value={leakForm.notes}
                onChange={e => setLeakForm({ ...leakForm, notes: e.target.value })}
                placeholder="Additional notes..."
                rows={3}
                style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: `1.5px solid ${C.border}`, borderRadius: 12, padding: '12px 14px', color: C.text, fontSize: 14, fontFamily: 'Inter, sans-serif', outline: 'none', resize: 'vertical', boxSizing: 'border-box' }}
              />
            </div>
            <div style={{ marginTop: 20, display: 'flex', alignItems: 'center', gap: 16 }}>
              <GradBtn onClick={submitLeak} size="lg" disabled={!leakForm.user_id}>⚡ Add Leak (with Transaction)</GradBtn>
              {leakForm.severity && (
                <div style={{ fontSize: 13, color: C.textMuted }}>
                  Score impact: <strong style={{ color: severityColor(leakForm.severity) }}>+{({ Low: 5, Medium: 10, High: 20, Critical: 40 })[leakForm.severity]} pts</strong>
                </div>
              )}
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );
};

// ─── MAIN APP ────────────────────────────────────────────────────────────────────
const PAGE_TITLES = {
  dashboard: 'Dashboard',
  profile: 'My Profile',
  leaks: 'Leak History',
  alerts: 'Alerts & Notifications',
  admin: 'Admin Panel',
};

export default function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState('dashboard');
  const [unread, setUnread] = useState(2);

  const handleLogin = (userData, token) => {
    localStorage.setItem('prt_token', token);
    localStorage.setItem('prt_user', JSON.stringify(userData));
    setUser(userData);
    setPage('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('prt_token');
    localStorage.removeItem('prt_user');
    setUser(null);
  };

  useEffect(() => {
    const stored = localStorage.getItem('prt_user');
    if (stored) {
      try { setUser(JSON.parse(stored)); } catch {}
    }
  }, []);

  // Floating background blobs
  const blobs = [
    { top: '5%', left: '60%', w: 500, h: 500, color: 'rgba(0,245,160,0.04)' },
    { top: '50%', left: '20%', w: 400, h: 400, color: 'rgba(0,217,245,0.04)' },
    { top: '70%', left: '70%', w: 300, h: 300, color: 'rgba(0,245,160,0.03)' },
  ];

  if (!user) return (
    <>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700;800&family=Inter:wght@400;500;600&display=swap'); * { margin:0; padding:0; box-sizing:border-box } body { background: #0B1220 } input::placeholder { color: rgba(148,163,184,0.5) }`}</style>
      <LoginPage onLogin={handleLogin} />
    </>
  );

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700;800&family=Inter:wght@400;500;600&display=swap');
        * { margin:0; padding:0; box-sizing:border-box }
        body { background: #0B1220; color: #E2E8F0; font-family: Inter, sans-serif }
        ::-webkit-scrollbar { width: 6px; height: 6px }
        ::-webkit-scrollbar-track { background: #111827 }
        ::-webkit-scrollbar-thumb { background: rgba(0,245,160,0.25); border-radius: 3px }
        input::placeholder { color: rgba(148,163,184,0.5) }
        select option { background: #111827; color: #E2E8F0 }
        @keyframes slideIn { from { opacity:0; transform:translateX(-10px) } to { opacity:1; transform:translateX(0) } }
        @keyframes fadeUp { from { opacity:0; transform:translateY(16px) } to { opacity:1; transform:translateY(0) } }
      `}</style>

      {/* Background blobs */}
      <div style={{ position: 'fixed', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
        {blobs.map((b, i) => (
          <div key={i} style={{ position: 'absolute', width: b.w, height: b.h, borderRadius: '50%', background: b.color, filter: 'blur(80px)', top: b.top, left: b.left }} />
        ))}
      </div>

      <div style={{ display: 'flex', minHeight: '100vh', position: 'relative', zIndex: 1 }}>
        <Sidebar active={page} setPage={setPage} user={user} onLogout={handleLogout} />

        <div style={{ flex: 1, marginLeft: 260, display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
          <Navbar
            title={PAGE_TITLES[page] || 'Dashboard'}
            user={user}
            unreadCount={unread}
            onAlerts={() => { setPage('alerts'); setUnread(0); }}
          />
          <main style={{ flex: 1, padding: 28, animation: 'fadeUp 0.4s ease' }}>
            {page === 'dashboard' && <DashboardPage user={user} />}
            {page === 'profile' && <ProfilePage user={user} />}
            {page === 'leaks' && <LeakHistoryPage />}
            {page === 'alerts' && <AlertsPage user={user} />}
            {page === 'admin' && user?.role === 'admin' && <AdminPanel />}
            {page === 'admin' && user?.role !== 'admin' && (
              <div style={{ textAlign: 'center', padding: 80, color: C.textMuted }}>
                <div style={{ fontSize: 48 }}>🚫</div>
                <div style={{ fontFamily: 'Poppins, sans-serif', fontWeight: 700, marginTop: 16 }}>Admin Access Required</div>
              </div>
            )}
          </main>
        </div>
      </div>
    </>
  );
}
