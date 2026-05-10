import React, { useState, useEffect, useCallback } from "react";
import './Dashboard.css';
import axios from "axios";

const CURRENT_USER_ID = 1;
const API_BASE        = "http://localhost:8080/api";

/* ─── Notification helper ────────────────────────────────────────────────── */
const useNotification = () => {
  const [notification, setNotification] = useState(null);
  const [notifType,    setNotifType]    = useState('info'); // 'info' | 'error'

  const show = useCallback((msg, type = 'info') => {
    setNotification(msg);
    setNotifType(type);
    setTimeout(() => setNotification(null), 2800);
  }, []);

  return { notification, notifType, show };
};

/* ─── Dashboard ──────────────────────────────────────────────────────────── */
const Dashboard = () => {
  const [products,         setProducts]         = useState([]);
  const [categories,       setCategories]       = useState([]);
  const [cartItems,        setCartItems]        = useState([]);
  const [activeMenu,       setActiveMenu]       = useState('accueil');
  const [searchQuery,      setSearchQuery]      = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isAdding,         setIsAdding]         = useState(null);
  const [loading,          setLoading]          = useState(true);
  const [sidebarOpen,      setSidebarOpen]      = useState(false);
  const [cartLoading,      setCartLoading]      = useState(false);

  const { notification, notifType, show: showNotification } = useNotification();

  /* ── Charger le panier depuis /api/ordersItem ── */
  const fetchCart = useCallback(async () => {
    setCartLoading(true);
    try {
      // FIX: utiliser l'endpoint ordersItem au lieu de /cart/:id
      const res = await axios.get(`${API_BASE}/ordersItem`);
      const data = res.data;
      console.log(data);

      // Normaliser : tableau direct ou objet avec items
      let items = Array.isArray(data) ? data : (data?.items ?? data?.content ?? []);

      // FIX: filtrer les items de l'utilisateur courant si l'API retourne tout
      items = items.filter(item => {
        const uid =
          item.userId     ??
          item.user?.id   ??
          item.order?.user?.id ??
          item.order?.userId;
        // Si pas de userId dans l'item, on garde tout (API déjà filtrée)
        return uid == null || String(uid) === String(CURRENT_USER_ID);
      });
      setCartItems(items);
    } catch (err) {
      console.error('Erreur chargement panier:', err);
      showNotification("Impossible de charger le panier.", 'error');
    } finally {
      setCartLoading(false);
    }
  }, [showNotification]);

  /* ── Chargement initial ── */
  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        const [prodRes, catRes] = await Promise.allSettled([
          axios.get(`${API_BASE}/products`),
          axios.get(`${API_BASE}/category/`),
        ]);

        if (prodRes.status === 'fulfilled') {
          const d = prodRes.value.data;
          setProducts(Array.isArray(d) ? d : (d?.content ?? d?.products ?? []));
        }
        if (catRes.status === 'fulfilled') {
          const d = catRes.value.data;
          setCategories(Array.isArray(d) ? d : (d?.content ?? []));
        }

        await fetchCart();
      } catch (error) {
        console.error("Erreur de synchronisation:", error);
        showNotification("Erreur de connexion au serveur.", 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [fetchCart, showNotification]);

  /* ── Ajouter au panier ── */
  const addToCart = async (product) => {
    setIsAdding(product.id);
    try {
      await axios.post(`${API_BASE}/cart/add`, {
        userId:    CURRENT_USER_ID,
        productId: product.id,
        quantity:  1,
      });
      // FIX: recharger depuis ordersItem après ajout pour avoir les vrais IDs
      await fetchCart();
      showNotification(`✓ ${product.name} ajouté au panier !`);
    } catch (err) {
      console.error(err);
      showNotification("Impossible d'ajouter l'article.", 'error');
    } finally {
      setIsAdding(null);
    }
  };

  /* ── Supprimer un item ── */
  const removeFromCart = async (item) => {
    // FIX: utiliser l'id de l'orderItem, pas du produit
    const orderItemId = item.id;
    const productId   = item.product?.id ?? item.productId;

    try {
      // Essayer d'abord avec l'id de l'orderItem
      if (orderItemId) {
        await axios.delete(`${API_BASE}/ordersItem/${orderItemId}`);
      } else {
        await axios.delete(`${API_BASE}/cart/remove/${CURRENT_USER_ID}/${productId}`);
      }
      // FIX: mise à jour optimiste + re-sync
      setCartItems(prev => prev.filter(i => i.id !== orderItemId));
      showNotification("Article supprimé.");
    } catch (err) {
      console.error(err);
      // Re-sync en cas d'erreur
      await fetchCart();
      showNotification("Erreur lors de la suppression.", 'error');
    }
  };

  /* ── Vider le panier ── */
  const clearCart = async () => {
    if (!window.confirm("Vider tout le panier ?")) return;
    try {
      await axios.delete(`${API_BASE}/cart/clear/${CURRENT_USER_ID}`);
      setCartItems([]);
      showNotification("Panier vidé.");
    } catch (err) {
      // Fallback: supprimer item par item
      try {
        await Promise.all(cartItems.map(item =>
          axios.delete(`${API_BASE}/ordersItem/${item.id}`)
        ));
        setCartItems([]);
        showNotification("Panier vidé.");
      } catch {
        showNotification("Erreur lors du vidage.", 'error');
      }
    }
  };

  /* ── Passer commande ── */
  const placeOrder = async () => {
    try {
      await axios.post(`${API_BASE}/orders`, {
        userId: CURRENT_USER_ID,
        items:  cartItems.map(item => ({
          productId: item.product?.id ?? item.productId,
          quantity:  item.quantity,
        })),
      });
      setCartItems([]);
      showNotification("Commande passée avec succès !");
      setActiveMenu('accueil');
    } catch (err) {
      console.error(err);
      showNotification("Erreur lors de la commande.", 'error');
    }
  };

  /* ── Filtrage produits ── */
  const filteredProducts = products.filter(p => {
    const matchCat    = selectedCategory === 'all' ||
                        String(p.category?.id) === String(selectedCategory);
    const matchSearch = !searchQuery ||
                        p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        p.description?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  /* ── Calculs panier ── */
  const getItemPrice = (item) =>
    item.price ??                              // orderItem a directement un price
    item.unitPrice ??
    item.product?.price ??
    0;

  const cartTotal = cartItems.reduce(
    (acc, item) => acc + getItemPrice(item) * (item.quantity || 1), 0
  );
  const cartCount = cartItems.reduce((acc, item) => acc + (item.quantity || 1), 0);

  /* ── Loader ── */
  if (loading) return (
    <div className="loader-screen">
      <div className="loader-inner">
        <div className="loader-ring"></div>
        <span>Chargement de AN Shop...</span>
      </div>
    </div>
  );

  return (
    <div className="app">

      {/* ── NAVBAR ── */}
      <header className="navbar">
        <div className="navbar-left">
          <button className="hamburger" onClick={() => setSidebarOpen(!sidebarOpen)}>
            <span/><span/><span/>
          </button>
          <div className="logo" onClick={() => { setActiveMenu('accueil'); setSelectedCategory('all'); }}>
            <span className="logo-icon">🛒</span>
            <span className="logo-text">AN <strong>Shop</strong></span>
          </div>
        </div>

        <div className="navbar-center">
          <div className="search-bar">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            <input
              type="text"
              placeholder="Rechercher un produit..."
              value={searchQuery}
              onChange={e => { setSearchQuery(e.target.value); setActiveMenu('accueil'); }}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', lineHeight: 1 }}
              >✕</button>
            )}
          </div>
        </div>

        <div className="navbar-right">
          {/* ── Cart button ── */}
          <button
            className={`cart-trigger ${activeMenu === 'panier' ? 'active' : ''}`}
            onClick={() => setActiveMenu('panier')}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
              <line x1="3" y1="6" x2="21" y2="6"/>
              <path d="M16 10a4 4 0 0 1-8 0"/>
            </svg>
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </button>

          {/* ── LOGIN BUTTON ── */}
          <a href="/login" className="login-btn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>
              <polyline points="10 17 15 12 10 7"/>
              <line x1="15" y1="12" x2="3" y2="12"/>
            </svg>
            <span>Connexion</span>
          </a>
        </div>
      </header>

      <div className="body-wrap">
        {/* ── SIDEBAR ── */}
        <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
          <nav className="sidebar-nav">
            <button
              className={`nav-item ${activeMenu === 'accueil' ? 'active' : ''}`}
              onClick={() => { setActiveMenu('accueil'); setSidebarOpen(false); }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
              Boutique
            </button>
            <button
              className={`nav-item ${activeMenu === 'panier' ? 'active' : ''}`}
              onClick={() => { setActiveMenu('panier'); setSidebarOpen(false); }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
              Mon Panier
              {cartCount > 0 && <span className="cart-badge sidebar-badge">{cartCount}</span>}
            </button>
          </nav>

          <div className="sidebar-footer">
            <div className="sidebar-divider"/>
            <p className="sidebar-label">Catégories</p>
            <button
              className={`cat-item ${selectedCategory === 'all' ? 'active' : ''}`}
              onClick={() => { setSelectedCategory('all'); setActiveMenu('accueil'); setSidebarOpen(false); }}
            >
              Tout voir ({products.length})
            </button>
            {categories.map(c => (
              <button
                key={c.id}
                className={`cat-item ${String(selectedCategory) === String(c.id) ? 'active' : ''}`}
                onClick={() => { setSelectedCategory(c.id); setActiveMenu('accueil'); setSidebarOpen(false); }}
              >
                {c.name}
                <span style={{ marginLeft: 'auto', fontSize: 11, opacity: .6 }}>
                  {products.filter(p => String(p.category?.id) === String(c.id)).length}
                </span>
              </button>
            ))}
          </div>
        </aside>

        {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}

        <main className="main">

          {/* ══════════════════ PAGE PANIER ══════════════════ */}
          {activeMenu === 'panier' ? (
            <div className="page-cart fade-in">
              <div className="page-header">
                <h1>Mon Panier</h1>
                {cartItems.length > 0 && (
                  <button className="btn-ghost-danger" onClick={clearCart}>Vider le panier</button>
                )}
              </div>

              {/* Loader panier */}
              {cartLoading ? (
                <div style={{ textAlign: 'center', padding: 40, color: '#94a3b8' }}>
                  <div className="loader-ring" style={{ margin: '0 auto 12px' }} />
                  Chargement du panier…
                </div>
              ) : cartItems.length === 0 ? (
                <div className="empty-state">
                  <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" strokeWidth="1.2" style={{ marginBottom: 16 }}>
                    <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
                    <line x1="3" y1="6" x2="21" y2="6"/>
                    <path d="M16 10a4 4 0 0 1-8 0"/>
                  </svg>
                  <p>Votre panier est vide</p>
                  <button className="btn-primary" onClick={() => setActiveMenu('accueil')}>
                    Continuer les achats
                  </button>
                </div>
              ) : (
                <div className="cart-layout">
                  <div className="cart-items">
                    {cartItems.map(item => {
                      // FIX: accès robuste aux propriétés selon la forme de l'objet
                      const product   = item.product ?? {};
                      const name      = product.name  ?? item.productName  ?? "Produit inconnu";
                      const imageUrl  = product.imageUrl ?? item.imageUrl  ?? null;
                      const unitPrice = getItemPrice(item);
                      const qty       = item.quantity ?? 1;

                      return (
                        <div key={item.id} className="cart-row">
                          <div className="cart-img">
                            {imageUrl
                              ? <img src={imageUrl} alt={name} />
                              : <span style={{ fontSize: 28 }}>📦</span>}
                          </div>
                          <div className="cart-info">
                            <p className="cart-name">{name}</p>
                            <p className="cart-qty">
                              Quantité : {qty} × ${unitPrice.toFixed(2)}
                            </p>
                          </div>
                          <div className="cart-price">
                            ${(unitPrice * qty).toFixed(2)}
                          </div>
                          <button
                            className="remove-btn"
                            onClick={() => removeFromCart(item)}
                            title="Supprimer"
                          >×</button>
                        </div>
                      );
                    })}
                  </div>

                  <div className="cart-summary">
                    <div className="summary-card">
                      <div style={{ marginBottom: 12 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, color: '#64748b', fontSize: 14 }}>
                          <span>Articles ({cartCount})</span>
                          <span>${cartTotal.toFixed(2)}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, color: '#64748b', fontSize: 14 }}>
                          <span>Livraison</span>
                          <span style={{ color: '#10b981', fontWeight: 600 }}>Gratuite</span>
                        </div>
                        <div style={{ height: 1, background: '#f1f5f9', margin: '12px 0' }} />
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 18 }}>
                          <span>Total</span>
                          <span>${cartTotal.toFixed(2)}</span>
                        </div>
                      </div>
                      <button className="btn-primary checkout-btn" onClick={placeOrder}>
                        Passer commande →
                      </button>
                      <button
                        onClick={() => setActiveMenu('accueil')}
                        style={{ width: '100%', marginTop: 10, background: 'none', border: 'none', color: '#64748b', fontSize: 13, cursor: 'pointer', textDecoration: 'underline' }}
                      >
                        Continuer les achats
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

          ) : (
          /* ══════════════════ PAGE BOUTIQUE ══════════════════ */
            <div className="page-shop fade-in">
              <div className="page-header">
                <div>
                  <h1>Boutique</h1>
                  <p className="result-count">
                    {filteredProducts.length} produit{filteredProducts.length !== 1 ? 's' : ''} trouvé{filteredProducts.length !== 1 ? 's' : ''}
                    {searchQuery && <> pour "<strong>{searchQuery}</strong>"</>}
                  </p>
                </div>
              </div>

              {filteredProducts.length === 0 ? (
                <div className="empty-state">
                  <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" strokeWidth="1.2" style={{ marginBottom: 16 }}>
                    <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
                  </svg>
                  <p>Aucun produit trouvé</p>
                  <button className="btn-primary" onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }}>
                    Réinitialiser les filtres
                  </button>
                </div>
              ) : (
                <div className="product-grid">
                  {filteredProducts.map(product => {
                    // FIX: vérifier si le produit est déjà dans le panier
                    const inCart = cartItems.some(
                      item => String(item.product?.id ?? item.productId) === String(product.id)
                    );

                    return (
                      <div key={product.id} className="product-card">
                        <div className="product-img">
                          {product.imageUrl
                            ? <img src={product.imageUrl} alt={product.name} />
                            : <span style={{ fontSize: 40 }}>📱</span>}
                          {inCart && (
                            <span style={{
                              position: 'absolute', top: 8, right: 8,
                              background: '#10b981', color: '#fff',
                              fontSize: 10, fontWeight: 700, padding: '2px 8px',
                              borderRadius: 999, letterSpacing: .5
                            }}>✓ Dans le panier</span>
                          )}
                        </div>
                        <div className="product-body">
                          <span className="product-tag">{product.category?.name || 'Général'}</span>
                          <h3 className="product-name">{product.name}</h3>
                          {product.description && (
                            <p style={{ fontSize: 12, color: '#94a3b8', margin: '4px 0 0', lineHeight: 1.4,
                              display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                              {product.description}
                            </p>
                          )}
                          <div className="product-footer">
                            <span className="product-price">${Number(product.price).toFixed(2)}</span>
                            <button
                              className={`add-btn ${isAdding === product.id ? 'loading' : ''} ${inCart ? 'in-cart' : ''}`}
                              onClick={() => addToCart(product)}
                              disabled={isAdding === product.id}
                            >
                              {isAdding === product.id ? (
                                <span style={{ display: 'inline-block', width: 14, height: 14, border: '2px solid rgba(255,255,255,.4)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin .6s linear infinite' }} />
                              ) : inCart ? (
                                '+ Ajouter encore'
                              ) : (
                                'Ajouter'
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* ── TOAST ── */}
      {notification && (
        <div className={`toast ${notifType === 'error' ? 'toast-error' : ''}`}>
          {notification}
        </div>
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }

        /* Login button */
        .login-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 8px 16px;
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          color: #fff !important;
          border-radius: 10px;
          text-decoration: none;
          font-size: 13px;
          font-weight: 600;
          box-shadow: 0 4px 12px rgba(99,102,241,.35);
          transition: transform .15s, box-shadow .15s;
          white-space: nowrap;
        }
        .login-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 6px 18px rgba(99,102,241,.45);
        }

        /* Cart badge in sidebar */
        .sidebar-badge {
          margin-left: auto;
          position: static !important;
          transform: none !important;
        }

        /* In-cart button variant */
        .add-btn.in-cart {
          background: #f0fdf4;
          color: #10b981;
          border: 1px solid #bbf7d0;
        }
        .add-btn.in-cart:hover { background: #dcfce7; }

        /* Toast error variant */
        .toast-error {
          background: #fee2e2 !important;
          color: #ef4444 !important;
          border-left: 4px solid #ef4444 !important;
        }

        /* Product img relative for badge */
        .product-img { position: relative; }
      `}</style>
    </div>
  );
};

export default Dashboard;