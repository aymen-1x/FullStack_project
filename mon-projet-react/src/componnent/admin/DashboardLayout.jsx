import React, { useState, useEffect } from 'react';
import 'bootstrap-icons/font/bootstrap-icons.css';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import Users from './Users';
import Products from './Products';
import Orders from './Orders';
import Categories from './Categories';
import Analytics from './Analytics';
import Settings from './Settings';
import './AdminDashboard.css';
import axios from 'axios';

/* ─── API endpoints ──────────────────────────────────────────────────────── */
const API_USERS    = 'http://localhost:8080/users';
const API_PRODUCTS = 'http://localhost:8080/api/products';
const API_ORDERS   = 'http://localhost:8080/api/orders';

/* ─── Layout ─────────────────────────────────────────────────────────────── */
const DashboardLayout = () => {
  const [activePage, setActivePage] = useState('dashboard');

  const renderContent = () => {
    switch (activePage) {
      case 'users':      return <Users />;
      case 'products':   return <Products />;
      case 'orders':     return <Orders />;
      case 'categories': return <Categories />;
      case 'analytics':  return <Analytics />;
      case 'settings':   return <Settings />;
      default:           return <Dashboard />;
    }
  };

  return (
    <div className="d-flex vh-100">
      <Sidebar activePage={activePage} setActivePage={setActivePage} />
      <div className="flex-grow-1 d-flex flex-column" style={{ overflow: 'hidden' }}>
        <Navbar />
        <main className="flex-grow-1" style={{ overflowY: 'auto' }}>
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

/* ─── Mini Bar Chart ─────────────────────────────────────────────────────── */
const SalesChart = ({ orders }) => {
  // Build monthly revenue from real orders
  const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const now = new Date();

  // Last 7 months
  const months = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 6 + i, 1);
    return { label: monthNames[d.getMonth()], month: d.getMonth(), year: d.getFullYear() };
  });

  const current = months.map(({ month, year }) =>
    orders
      .filter(o => {
        const d = new Date(o.orderDate);
        return d.getMonth() === month && d.getFullYear() === year;
      })
      .reduce((sum, o) => sum + (o.totalAmount || 0), 0)
  );

  // Fallback to demo data if no real orders yet
  const hasData = current.some(v => v > 0);
  const display  = hasData ? current : [55, 72, 60, 85, 70, 92, 78];
  const max      = Math.max(...display) || 1;
  const H        = 180;

  return (
    <>
      <div className="chart-area">
        <div className="chart-y-lines">
          {[0,1,2,3,4].map(i => <div key={i} className="chart-y-line" />)}
        </div>
        {months.map((m, i) => (
          <div key={m.label + i} className="chart-bar-group">
            <div className="chart-bars">
              <div
                className="cbar primary"
                style={{ height: `${(display[i] / max) * H}px` }}
                title={hasData ? `${m.label}: $${display[i].toFixed(0)}` : `Demo: $${display[i]}k`}
              />
            </div>
            <span className="chart-label">{m.label}</span>
          </div>
        ))}
      </div>
      <div className="chart-legend">
        <div className="legend-item"><span className="legend-dot primary" />Monthly Revenue {!hasData && '(demo)'}</div>
      </div>
    </>
  );
};

/* ─── Skeleton loader ────────────────────────────────────────────────────── */
const Skeleton = ({ w = '100%', h = 20, radius = 6 }) => (
  <div style={{
    width: w, height: h, borderRadius: radius,
    background: 'linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%)',
    backgroundSize: '200% 100%',
    animation: 'shimmer 1.4s infinite',
  }} />
);

/* ─── Dashboard Page ─────────────────────────────────────────────────────── */
const Dashboard = () => {
  const [users,    setUsers]    = useState([]);
  const [products, setProducts] = useState([]);
  const [orders,   setOrders]   = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      setError(null);
      try {
        const [uRes, pRes, oRes] = await Promise.allSettled([
          axios.get(API_USERS),
          axios.get(API_PRODUCTS),
          axios.get(API_ORDERS),
        ]);

        // Helper: extract array from various response shapes
        const toArray = (res) => {
          if (res.status !== 'fulfilled') return [];
          const d = res.value.data;
          if (Array.isArray(d)) return d;
          return d?.content ?? d?.data ?? d?.users ?? d?.products ?? d?.orders ?? [];
        };

        const usersData    = toArray(uRes);
        const productsData = toArray(pRes);
        const ordersData   = toArray(oRes);

        setUsers(usersData);
        setProducts(productsData);
        setOrders(ordersData);
      } catch (e) {
        console.error(e);
        setError('Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  /* ── Computed stats ── */
  const totalRevenue = orders.reduce((s, o) => s + (o.totalAmount || 0), 0);
  const admins       = users.filter(u => u.role === 'ADMIN').length;

  const statusKey = { COMPLETED: 'completed', PENDING: 'pending', SHIPPED: 'shipped', CANCELLED: 'cancelled' };

  // Last 5 orders sorted by date desc
  const recentOrders = [...orders]
    .sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate))
    .slice(0, 5);

  // Recent activities derived from latest orders
  const activities = recentOrders.slice(0, 3).map(o => ({
    color: o.status === 'PENDING' ? 'amber' : o.status === 'COMPLETED' ? 'teal' : 'blue',
    icon:  o.status === 'PENDING' ? 'bi-receipt' : 'bi-check2-circle',
    title: `Order ${o.status?.toLowerCase()}`,
    sub:   `Order #${o.id} — $${Number(o.totalAmount || 0).toFixed(2)}`,
    time:  o.orderDate ? new Date(o.orderDate).toLocaleDateString() : '—',
  }));

  // Low-stock products (stock < 5)
  const lowStock = products.filter(p => (p.stock ?? p.quantity ?? p.stockQuantity ?? Infinity) < 5);
  if (lowStock.length > 0 && activities.length < 4) {
    activities.push({
      color: 'rose', icon: 'bi-exclamation-triangle',
      title: 'Low stock alert',
      sub:   `${lowStock.length} product(s) running low`,
      time:  'Now',
    });
  }

  const stats = [
    { label: 'Total Users',    value: loading ? null : users.length,                        icon: 'bi-people',    color: 'blue'  },
    { label: 'Total Products', value: loading ? null : products.length,                     icon: 'bi-box-seam',  color: 'teal'  },
    { label: 'Total Orders',   value: loading ? null : orders.length,                       icon: 'bi-receipt',   color: 'amber' },
    { label: 'Revenue',        value: loading ? null : `$${totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, icon: 'bi-cash-coin', color: 'rose' },
  ];

  return (
    <div className="container-fluid p-4 dashboard-container">
      <style>{`
        @keyframes shimmer {
          0%   { background-position: 200% 0 }
          100% { background-position: -200% 0 }
        }
      `}</style>

      {/* ── Header ── */}
      <div className="mb-4 d-flex justify-content-between align-items-start flex-wrap gap-2">
        <div>
          <h1 className="h3 fw-bold mb-1" style={{ color: '#0f172a', letterSpacing: '-0.03em' }}>Dashboard</h1>
          <p style={{ color: '#94a3b8', fontSize: '0.875rem', margin: 0 }}>
            Welcome back, Admin! Here's what's happening in your store today.
          </p>
        </div>
        <button
          onClick={() => window.location.reload()}
          style={{ padding: '8px 16px', borderRadius: 10, border: '1px solid #e2e8f0', background: '#fff', color: '#64748b', fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}
        >
          <i className="bi bi-arrow-clockwise"></i> Refresh
        </button>
      </div>

      {/* ── Error banner ── */}
      {error && (
        <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 10, padding: '12px 16px', marginBottom: 20, color: '#ef4444', fontSize: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
          <i className="bi bi-exclamation-circle-fill"></i> {error}
        </div>
      )}

      {/* ── Stats ── */}
      <div className="row mb-4">
        {stats.map((s, idx) => (
          <div key={idx} className="col-lg-3 col-md-6 mb-3">
            <div className="stat-card">
              <div className={`stat-card-icon ${s.color}`}>
                <i className={`bi ${s.icon}`} />
              </div>
              <div className="stat-card-label">{s.label}</div>
              <div className="stat-card-value">
                {s.value === null
                  ? <Skeleton w={80} h={28} />
                  : s.value}
              </div>
              <div className="stat-card-footer" style={{ color: '#94a3b8', fontSize: 12, marginTop: 6 }}>
                Live data
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Chart + Activities ── */}
      <div className="row mb-4">

        {/* Sales chart */}
        <div className="col-lg-8 mb-3">
          <div className="card border-0">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h5 className="card-title mb-0">Sales Overview</h5>
              <span style={{ fontSize: '0.72rem', fontWeight: 600, padding: '4px 12px', background: '#eff6ff', color: '#2563eb', borderRadius: 20 }}>
                {loading ? '…' : `${orders.length} orders`}
              </span>
            </div>
            <div className="card-body">
              {loading
                ? <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><div className="spinner-border text-primary" style={{ width: 32, height: 32 }} /></div>
                : <SalesChart orders={orders} />}
            </div>
          </div>
        </div>

        {/* Recent activities */}
        <div className="col-lg-4 mb-3">
          <div className="card border-0 h-100">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h5 className="card-title mb-0">Recent Activities</h5>
              <span style={{ fontSize: '0.72rem', fontWeight: 600, padding: '4px 12px', background: '#f1f5f9', color: '#64748b', borderRadius: 20 }}>Live</span>
            </div>
            <div className="card-body" style={{ padding: '0 1.25rem' }}>
              {loading ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16, paddingTop: 16 }}>
                  {[1,2,3].map(i => <Skeleton key={i} h={48} radius={10} />)}
                </div>
              ) : activities.length === 0 ? (
                <p style={{ color: '#94a3b8', fontSize: 13, padding: '16px 0' }}>No recent activity.</p>
              ) : activities.map((a, i) => (
                <div key={i} className="activity-item">
                  <div className={`activity-dot ${a.color}`}>
                    <i className={`bi ${a.icon}`} />
                  </div>
                  <div>
                    <div className="activity-title">{a.title}</div>
                    <div className="activity-sub">{a.sub}</div>
                    <div className="activity-time">{a.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Recent Orders table ── */}
      <div className="card border-0">
        <div className="card-header d-flex justify-content-between align-items-center">
          <h5 className="card-title mb-0">Recent Orders</h5>
          <span style={{ fontSize: '0.72rem', fontWeight: 600, padding: '4px 12px', background: '#eff6ff', color: '#2563eb', borderRadius: 20 }}>
            {loading ? '…' : `${orders.length} total`}
          </span>
        </div>
        <div className="table-responsive">
          {loading ? (
            <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[1,2,3,4].map(i => <Skeleton key={i} h={40} radius={8} />)}
            </div>
          ) : recentOrders.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
              <i className="bi bi-inbox" style={{ fontSize: 32, display: 'block', marginBottom: 8 }}></i>
              No orders yet.
            </div>
          ) : (
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((o, idx) => {
                  // Support both nested user object and flat fields
                  const customer = o.usr ?? o.user ?? {};
                  const firstName = customer.firstName ?? o.customerName ?? '?';
                  const lastName  = customer.lastName  ?? '';
                  const fullName  = `${firstName} ${lastName}`.trim();
                  const initials  = `${firstName[0] ?? ''}${lastName[0] ?? ''}`.toUpperCase();
                  const statusRaw = (o.status ?? '').toUpperCase();
                  const statusCss = statusKey[statusRaw] ?? 'pending';

                  return (
                    <tr key={o.id ?? idx}>
                      <td><span className="td-id">#{o.id}</span></td>
                      <td>
                        <span className="td-customer">
                          <span className="customer-avatar">{initials || '?'}</span>
                          {fullName || 'Unknown'}
                        </span>
                      </td>
                      <td><span className="td-amount">${Number(o.totalAmount || 0).toFixed(2)}</span></td>
                      <td><span className={`status-badge ${statusCss}`}>{o.status}</span></td>
                      <td style={{ color: '#64748b', fontSize: '0.8125rem' }}>
                        {o.orderDate ? new Date(o.orderDate).toLocaleDateString() : '—'}
                      </td>
                      <td><button className="btn-view">View</button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* ── Quick stats footer ── */}
      {!loading && (
        <div style={{ display: 'flex', gap: 12, marginTop: 20, flexWrap: 'wrap' }}>
          {[
            { label: 'Admins',            value: admins,                                                       color: '#ef4444' },
            { label: 'Pending Orders',    value: orders.filter(o => o.status === 'PENDING').length,            color: '#f59e0b' },
            { label: 'Completed Orders',  value: orders.filter(o => o.status === 'COMPLETED').length,          color: '#10b981' },
            { label: 'Low Stock Items',   value: lowStock.length,                                              color: '#8b5cf6' },
          ].map(({ label, value, color }) => (
            <div key={label} style={{ flex: '1 1 160px', background: '#fff', border: '1px solid #f1f5f9', borderRadius: 12, padding: '14px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 13, color: '#64748b', fontWeight: 500 }}>{label}</span>
              <span style={{ fontSize: 18, fontWeight: 700, color }}>{value}</span>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default DashboardLayout;