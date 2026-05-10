import axios from 'axios';
import React, { useEffect, useState } from 'react';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalCategories, setTotalCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');

  // Nouveaux états pour l'ajout
  const [showModal, setShowModal] = useState(false);
  const [newCategory, setNewCategory] = useState({ name: '', description: '' });

  useEffect(() => {
    loadcategories();
    loadTotalProducts();
    loadTotalCategories();
  }, []);

  const loadcategories = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/category/');
      setCategories(response.data);
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const loadTotalCategories = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/category/product-count-by-category');
      setTotalCategories(response.data);
    } catch (error) {
      console.error('Error loading total categories:', error);
    }
  };

  const loadTotalProducts = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/products/totalQuantite');
      setTotalProducts(response.data);
    } catch (error) {
      console.error('Error loading total products:', error);
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:8080/api/category/', newCategory);
      setNewCategory({ name: '', description: '' }); // Reset form
      setShowModal(false); // Close modal
      loadcategories(); // Reload list
    } catch (error) {
      console.error('Error adding category:', error);
      alert("Error adding category. Please try again.");
    }
  };

  const handelDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this category?")) return;
    try {
      await axios.delete(`http://localhost:8080/api/category/${id}`);
      loadcategories();
    } catch (error) {
      console.error('Error deleting category:', error);
    }
  };

  const getCountByCategory = (name) => {
    const found = totalCategories.find(
      (c) => c.category.toLowerCase() === name.toLowerCase()
    );
    return found ? found.count : 0;
  };

  const filteredCategories = categories.filter(cat => {
    const matchSearch = cat.name.toLowerCase().includes(searchTerm.toLowerCase());
    const count = getCountByCategory(cat.name);
    const status = count > 0 ? 'Active' : 'Inactive';
    const matchStatus = filterStatus === 'All' || status === filterStatus;
    return matchSearch && matchStatus;
  });

  return (
    <div style={styles.container}>
      {/* MODAL FORM */}
      {showModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <div style={styles.modalHeader}>
              <h2 style={{ margin: 0 }}>Add New Category</h2>
              <button onClick={() => setShowModal(false)} style={styles.closeBtn}>×</button>
            </div>
            <form onSubmit={handleAddCategory}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Category Name</label>
                <input
                  required
                  style={styles.modalInput}
                  value={newCategory.name}
                  onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                  placeholder="e.g. Electronics"
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Description</label>
                <textarea
                  style={{ ...styles.modalInput, minHeight: '100px', resize: 'vertical' }}
                  value={newCategory.description}
                  onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                  placeholder="Describe this category..."
                />
              </div>
              <div style={styles.modalActions}>
                <button type="button" onClick={() => setShowModal(false)} style={styles.cancelBtn}>Cancel</button>
                <button type="submit" style={styles.submitBtn}>Save Category</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* HEADER */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>
            <i className="bi bi-grid-3x3-gap-fill" style={{ marginRight: 10 }}></i>
            Categories Management
          </h1>
          <p style={styles.subtitle}>Organize and manage product categories</p>
        </div>
      </div>

      {/* STATS */}
      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <i className="bi bi-grid-3x3-gap-fill" style={styles.icon}></i>
          <div>
            <h2 style={styles.statValue}>{categories.length}</h2>
            <p style={styles.statLabel}>Total Categories</p>
          </div>
        </div>

        <div style={styles.statCard}>
          <i className="bi bi-check-circle-fill" style={{ ...styles.icon, color: '#22c55e' }}></i>
          <div>
            <h2 style={styles.statValue}>{categories.filter(cat => getCountByCategory(cat.name) > 0).length}</h2>
            <p style={styles.statLabel}>Active</p>
          </div>
        </div>

        <div style={styles.statCard}>
          <i className="bi bi-box-seam" style={{ ...styles.icon, color: '#38bdf8' }}></i>
          <div>
            <h2 style={styles.statValue}>{totalProducts}</h2>
            <p style={styles.statLabel}>Total Products</p>
          </div>
        </div>
      </div>

      {/* SEARCH + FILTER + ADD BUTTON */}
      <div style={styles.filterCard}>
        <div style={styles.searchWrapper}>
          <i className="bi bi-search" style={styles.searchIcon}></i>
          <input
            style={styles.input}
            placeholder="Search categories..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <select
          style={styles.selectInput}
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="All">All Status</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>

        <button style={styles.addBtn} onClick={() => setShowModal(true)}>
          <i className="bi bi-plus-lg"></i> Add Category
        </button>
      </div>

      {/* GRID */}
      <div style={styles.grid}>
        {filteredCategories.map(cat => {
          const count = getCountByCategory(cat.name);
          const isActive = count > 0;

          return (
            <div key={cat.id} style={styles.card}>
              <div style={styles.cardHeader}>
                <h3 style={{ margin: 0 }}>{cat.name}</h3>
                <span
                  style={{
                    ...styles.badge,
                    background: isActive ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                    color: isActive ? '#22c55e' : '#ef4444',
                    border: `1px solid ${isActive ? '#22c55e' : '#ef4444'}`
                  }}
                >
                  {isActive ? 'Active' : 'Inactive'}
                </span>
              </div>

              <p style={styles.desc}>{cat.description || "No description provided."}</p>

              <div style={styles.infoRow}>
                <div>
                  <p style={styles.small}>Products</p>
                  <strong>{count}</strong>
                </div>
                <div>
                  <p style={styles.small}>Created</p>
                  <strong>{cat.createdDate || "N/A"}</strong>
                </div>
              </div>

              <div style={styles.actions}>
                <button style={styles.editBtn}>
                  <i className="bi bi-pencil"></i> Edit
                </button>
                <button
                  style={styles.deleteBtn}
                  onClick={() => handelDelete(cat.id)}
                >
                  <i className="bi bi-trash"></i>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const styles = {
  // Vos styles existants + ajouts
  container: { background: '#0f172a', minHeight: '100vh', padding: 24, color: '#e2e8f0', fontFamily: 'system-ui' },
  header: { marginBottom: 20 },
  title: { display: 'flex', alignItems: 'center', fontSize: 26, fontWeight: 800, margin: 0 },
  subtitle: { color: '#94a3b8', marginTop: 5 },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 20 },
  statCard: { background: '#111827', border: '1px solid #1f2937', borderRadius: 16, padding: 16, display: 'flex', gap: 12, alignItems: 'center' },
  icon: { fontSize: 22, color: '#60a5fa' },
  statValue: { margin: 0, fontSize: 22 },
  statLabel: { margin: 0, fontSize: 12, color: '#94a3b8' },
  filterCard: { background: '#111827', border: '1px solid #1f2937', padding: 16, borderRadius: 16, display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 20 },
  searchWrapper: { flex: 2, position: 'relative', minWidth: '200px' },
  searchIcon: { position: 'absolute', left: 10, top: 12, color: '#64748b' },
  input: { width: '100%', padding: '12px 12px 12px 35px', borderRadius: 12, border: '1px solid #1f2937', background: '#0b1220', color: '#e2e8f0', outline: 'none' },
  selectInput: { flex: 1, minWidth: '150px', padding: 12, borderRadius: 12, border: '1px solid #1f2937', background: '#0b1220', color: '#e2e8f0', outline: 'none' },
  addBtn: { padding: '12px 24px', borderRadius: 12, border: 'none', background: '#3b82f6', color: '#fff', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 },
  card: { background: '#111827', border: '1px solid #1f2937', borderRadius: 16, padding: 16, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 },
  badge: { padding: '2px 8px', borderRadius: 6, fontSize: 11, fontWeight: 600 },
  desc: { color: '#94a3b8', fontSize: 13, marginBottom: 15, lineHeight: '1.5' },
  infoRow: { display: 'flex', justifyContent: 'space-between', marginTop: 'auto', paddingTop: 10, borderTop: '1px solid #1f2937', fontSize: 13, color: '#94a3b8' },
  small: { margin: 0, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' },
  actions: { marginTop: 15, display: 'flex', gap: 10 },
  editBtn: { flex: 1, padding: 8, borderRadius: 10, border: '1px solid #1f2937', background: '#0b1220', color: '#60a5fa', cursor: 'pointer', transition: '0.2s' },
  deleteBtn: { width: 42, borderRadius: 10, border: '1px solid #1f2937', background: '#0b1220', color: '#ef4444', cursor: 'pointer', transition: '0.2s' },

  // STYLES DU MODAL
  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 },
  modalContent: { background: '#111827', border: '1px solid #1f2937', padding: 24, borderRadius: 20, width: '100%', maxWidth: '450px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.5)' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  closeBtn: { background: 'none', border: 'none', color: '#94a3b8', fontSize: 24, cursor: 'pointer' },
  formGroup: { marginBottom: 15 },
  label: { display: 'block', marginBottom: 8, fontSize: 14, color: '#94a3b8' },
  modalInput: { width: '100%', padding: 12, borderRadius: 10, border: '1px solid #1f2937', background: '#0b1220', color: '#fff', outline: 'none' },
  modalActions: { display: 'flex', gap: 12, marginTop: 24 },
  cancelBtn: { flex: 1, padding: 12, borderRadius: 10, border: '1px solid #1f2937', background: 'transparent', color: '#fff', cursor: 'pointer' },
  submitBtn: { flex: 2, padding: 12, borderRadius: 10, border: 'none', background: '#3b82f6', color: '#fff', fontWeight: 600, cursor: 'pointer' }
};

export default Categories;