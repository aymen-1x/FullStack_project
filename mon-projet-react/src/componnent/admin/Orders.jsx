import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');

  const API_URL = "http://localhost:8080/api/orders"; // Ajustez l'URL selon votre backend

  // --- CHARGEMENT DES DONNÉES ---
  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await axios.get(API_URL);
      setOrders(response.data);
    } catch (error) {
      console.error("Erreur lors de la récupération des commandes:", error);
    } finally {
      setLoading(false);
    }
  };

  const statuses = ['All', 'Pending', 'Processing', 'Shipped', 'Delivered', 'Completed'];

  // --- FILTRAGE ---
  const filteredOrders = orders.filter(order => {
    const orderId = String(order.id || '').toLowerCase();
    const customerName = String(order.customer || '').toLowerCase();
    
    return (
      (orderId.includes(searchTerm.toLowerCase()) ||
       customerName.includes(searchTerm.toLowerCase())) &&
      (filterStatus === 'All' || order.status === filterStatus)
    );
  });

  // --- HELPERS (ICONES & CLASSES) ---
  const statusIcon = (status) => {
    switch (status) {
      case 'Completed': case 'Delivered': return 'bi-check-circle-fill';
      case 'Pending': return 'bi-hourglass-split';
      case 'Processing': return 'bi-gear-fill';
      case 'Shipped': return 'bi-truck';
      default: return 'bi-question-circle';
    }
  };

  const priorityIcon = (p) => {
    switch (p) {
      case 'High': return 'bi-exclamation-triangle-fill';
      case 'Normal': return 'bi-dash-circle';
      default: return 'bi-arrow-down-circle';
    }
  };

  const statusClass = (status) => {
    switch (status) {
      case 'Completed': case 'Delivered': return 'st-success';
      case 'Pending': return 'st-warning';
      case 'Processing': return 'st-info';
      case 'Shipped': return 'st-purple';
      default: return 'st-muted';
    }
  };

  const priorityClass = (p) => {
    switch (p) {
      case 'High': return 'pr-high';
      case 'Normal': return 'pr-normal';
      default: return 'pr-low';
    }
  };

  return (
    <>
      <style>{`
        :root { --bg: #0f172a; --card: #1e293b; --text: #e2e8f0; --muted: #94a3b8; --border: #334155; --primary: #6366f1; }
        body { background: var(--bg); }
        .page { padding: 24px; font-family: 'DM Sans', sans-serif; color: var(--text); }
        .header { display: flex; justify-content: space-between; margin-bottom: 20px; flex-wrap: wrap; gap: 10px; }
        .title { font-size: 26px; font-weight: 800; }
        .subtitle { color: var(--muted); font-size: 14px; }
        .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 16px; }
        @media (max-width: 900px) { .grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 600px) { .grid { grid-template-columns: 1fr; } }
        .card { background: var(--card); border: 1px solid var(--border); border-radius: 14px; padding: 14px; }
        .input, .select { width: 100%; padding: 10px 12px; border-radius: 10px; border: 1px solid var(--border); background: var(--card); color: var(--text); outline: none; }
        .table-container { overflow-x: auto; background: var(--card); border-radius: 14px; border: 1px solid var(--border); }
        table { width: 100%; min-width: 800px; border-collapse: collapse; }
        th, td { padding: 14px; border-bottom: 1px solid var(--border); text-align: left; }
        th { font-size: 11px; color: var(--muted); text-transform: uppercase; }
        tr:hover { background: rgba(99,102,241,0.08); }
        .badge { padding: 5px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; display: inline-flex; align-items: center; gap: 6px; }
        .st-success { background: rgba(34,197,94,0.15); color: #22c55e; }
        .st-warning { background: rgba(245,158,11,0.15); color: #f59e0b; }
        .st-info { background: rgba(59,130,246,0.15); color: #60a5fa; }
        .st-purple { background: rgba(168,85,247,0.15); color: #a855f7; }
        .pr-high { background: rgba(239,68,68,0.15); color: #ef4444; }
        .pr-normal { background: rgba(148,163,184,0.15); color: #94a3b8; }
        .pr-low { background: rgba(34,197,94,0.10); color: #22c55e; }
        .loader { text-align: center; padding: 40px; color: var(--muted); }
      `}</style>

      <div className="page">
        <div className="header">
          <div>
            <div className="title">
              <i className="bi bi-box-seam me-2"></i>
              Orders Management
            </div>
            <div className="subtitle">Track and manage all orders (Dynamic)</div>
          </div>
          <button className="card" style={{cursor: 'pointer'}} onClick={fetchOrders}>
             <i className="bi bi-arrow-clockwise"></i> Refresh
          </button>
        </div>

        <div className="grid">
          <div className="card"><i className="bi bi-list-ul me-2"></i>Total: {orders.length}</div>
          <div className="card"><i className="bi bi-hourglass me-2"></i>Pending: {orders.filter(o => o.status === 'Pending').length}</div>
          <div className="card"><i className="bi bi-truck me-2"></i>Shipped: {orders.filter(o => o.status === 'Shipped').length}</div>
          <div className="card"><i className="bi bi-check-circle me-2"></i>Completed: {orders.filter(o => o.status === 'Completed').length}</div>
        </div>

        <div className="card" style={{ marginBottom: 16 }}>
          <div className="grid" style={{ gridTemplateColumns: "2fr 1fr", marginBottom: 0 }}>
            <div style={{ position: "relative" }}>
              <i className="bi bi-search" style={{ position: "absolute", left: 12, top: 12, color: "#94a3b8" }}></i>
              <input
                className="input"
                style={{ paddingLeft: 35 }}
                placeholder="Search orders..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <select className="select" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
              {statuses.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="table-container">
          {loading ? (
            <div className="loader">
              <div className="spinner-border text-primary me-2" role="status"></div>
              Loading orders...
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th><i className="bi bi-hash"></i> Order</th>
                  <th><i className="bi bi-person"></i> Customer</th>
                  <th><i className="bi bi-currency-dollar"></i> Amount</th>
                  <th><i className="bi bi-box"></i> Items</th>
                  <th><i className="bi bi-info-circle"></i> Status</th>
                  <th><i className="bi bi-flag"></i> Priority</th>
                  <th><i className="bi bi-calendar"></i> Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.length > 0 ? filteredOrders.map(order => (
                  <tr key={order.id}>
                    <td>{order.id}</td>
                    <td>{order.customer}</td>
                    {/* Formatage du prix si c'est un nombre */}
                    <td>{typeof order.amount === 'number' ? `$${order.amount.toFixed(2)}` : order.amount}</td>
                    <td>{order.items}</td>
                    <td>
                      <span className={`badge ${statusClass(order.status)}`}>
                        <i className={`bi ${statusIcon(order.status)}`}></i>
                        {order.status}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${priorityClass(order.priority)}`}>
                        <i className={`bi ${priorityIcon(order.priority)}`}></i>
                        {order.priority}
                      </span>
                    </td>
                    <td>
                      <i className="bi bi-clock me-1"></i>
                      {order.date}
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', color: 'var(--muted)' }}>No orders found</td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
};

export default Orders;