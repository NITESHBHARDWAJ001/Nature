import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import axios from 'axios';
import PostCard from '../components/PostCard';

// Tab Button Component
const TabButton = ({ active, onClick, icon, label, count }) => (
  <button
    onClick={onClick}
    style={{
      padding: '12px 20px',
      background: 'none',
      border: 'none',
      borderBottom: active ? '3px solid #2e7d32' : '3px solid transparent',
      color: active ? '#2e7d32' : '#666',
      fontWeight: active ? '600' : '500',
      fontSize: '15px',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    }}
  >
    <span>{icon}</span>
    <span>{label}</span>
    <span style={{
      background: active ? '#2e7d32' : '#e0e0e0',
      color: active ? 'white' : '#666',
      padding: '2px 8px',
      borderRadius: '12px',
      fontSize: '12px',
      fontWeight: '600'
    }}>
      {count}
    </span>
  </button>
);

// Product Card Component
const ProductCard = ({ product, onDelete }) => (
  <div className="card" style={{ overflow: 'hidden', padding: 0 }}>
    {product.images && product.images[0] && (
      <img 
        src={`http://localhost:5000${product.images[0]}`} 
        alt={product.name}
        style={{ width: '100%', height: '200px', objectFit: 'cover' }}
      />
    )}
    <div style={{ padding: '15px' }}>
      <h4 style={{ margin: '0 0 8px 0', fontSize: '16px' }}>{product.name}</h4>
      <p style={{ 
        color: '#666', 
        fontSize: '13px', 
        margin: '0 0 12px 0',
        display: '-webkit-box',
        WebkitLineClamp: 2,
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden'
      }}>
        {product.description}
      </p>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <div>
          <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#2e7d32' }}>
            ₹{product.price}
          </div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            Stock: {product.stock} {product.unit}
          </div>
        </div>
        <div style={{
          padding: '4px 10px',
          borderRadius: '12px',
          fontSize: '12px',
          fontWeight: '600',
          background: product.isAvailable ? '#e8f5e9' : '#ffebee',
          color: product.isAvailable ? '#2e7d32' : '#c62828'
        }}>
          {product.isAvailable ? 'Available' : 'Unavailable'}
        </div>
      </div>
      <div style={{ display: 'flex', gap: '8px' }}>
        <Link to={`/product/${product._id}`} style={{ flex: 1 }}>
          <button className="btn btn-secondary" style={{ width: '100%', padding: '8px' }}>
            View
          </button>
        </Link>
        <button 
          onClick={() => onDelete(product._id)}
          className="btn"
          style={{ 
            flex: 1,
            padding: '8px',
            background: '#ffebee',
            color: '#c62828'
          }}
        >
          Delete
        </button>
      </div>
    </div>
  </div>
);

// Order Card Component
const OrderCard = ({ order, type, onUpdateStatus }) => {
  const getStatusColor = (status) => {
    const colors = {
      pending: '#ff9800',
      confirmed: '#2196f3',
      processing: '#9c27b0',
      shipped: '#00bcd4',
      delivered: '#4caf50',
      cancelled: '#f44336'
    };
    return colors[status] || '#666';
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="card" style={{ marginBottom: '15px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
        <div>
          <div style={{ fontSize: '14px', color: '#666', marginBottom: '4px' }}>
            Order ID: <span style={{ fontWeight: '600', color: '#333' }}>{order._id.slice(-8)}</span>
          </div>
          <div style={{ fontSize: '13px', color: '#999' }}>
            {formatDate(order.createdAt)}
          </div>
        </div>
        <div style={{
          padding: '6px 14px',
          borderRadius: '20px',
          fontSize: '13px',
          fontWeight: '600',
          background: `${getStatusColor(order.orderStatus)}20`,
          color: getStatusColor(order.orderStatus),
          height: 'fit-content'
        }}>
          {order.orderStatus.toUpperCase()}
        </div>
      </div>

      {type === 'purchase' && order.userId && (
        <div style={{ fontSize: '14px', marginBottom: '10px' }}>
          <strong>Shipping to:</strong> {order.shippingAddress?.address}, {order.shippingAddress?.city}
        </div>
      )}

      {type === 'sale' && order.userId && (
        <div style={{ fontSize: '14px', marginBottom: '10px', padding: '10px', background: '#f5f5f5', borderRadius: '8px' }}>
          <strong>Customer:</strong> {order.userId?.name || 'N/A'}<br/>
          <strong>Contact:</strong> {order.userId?.email || 'N/A'}<br/>
          <strong>Ship to:</strong> {order.shippingAddress?.address}, {order.shippingAddress?.city}, {order.shippingAddress?.pincode}
        </div>
      )}

      <div style={{ borderTop: '1px solid #efefef', paddingTop: '12px', marginBottom: '12px' }}>
        <strong style={{ display: 'block', marginBottom: '8px', fontSize: '14px' }}>Items:</strong>
        {order.items?.map((item, idx) => (
          <div key={idx} style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            padding: '8px 0',
            borderBottom: idx < order.items.length - 1 ? '1px solid #f5f5f5' : 'none'
          }}>
            <div>
              <div style={{ fontWeight: '500', fontSize: '14px' }}>
                {item.productId?.name || 'Product'}
              </div>
              <div style={{ fontSize: '12px', color: '#666' }}>
                Qty: {item.quantity} × ₹{item.price}
              </div>
            </div>
            <div style={{ fontWeight: '600', fontSize: '14px' }}>
              ₹{item.quantity * item.price}
            </div>
          </div>
        ))}
      </div>

      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        paddingTop: '12px',
        borderTop: '2px solid #efefef'
      }}>
        <div style={{ fontSize: '16px', fontWeight: 'bold' }}>
          Total: ₹{order.totalAmount}
        </div>
        {type === 'sale' && onUpdateStatus && order.orderStatus !== 'delivered' && order.orderStatus !== 'cancelled' && (
          <select
            value={order.orderStatus}
            onChange={(e) => onUpdateStatus(order._id, e.target.value)}
            style={{
              padding: '8px 12px',
              borderRadius: '6px',
              border: '1px solid #ddd',
              fontSize: '13px',
              fontWeight: '600',
              cursor: 'pointer',
              background: 'white'
            }}
          >
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
          </select>
        )}
      </div>
    </div>
  );
};

const Profile = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('posts');
  const [posts, setPosts] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [sellerOrders, setSellerOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    bio: '',
    profilePhotoURL: '',
    pincode: '',
    isPrivate: false,
    website: ''
  });

  useEffect(() => {
    if (user) {
      fetchUserData();
      setEditForm({
        name: user.name || '',
        bio: user.bio || '',
        profilePhotoURL: user.profilePhotoURL || '',
        pincode: user.pincode || '',
        isPrivate: user.isPrivate || false,
        website: user.website || ''
      });
    }
  }, [user]);

  const fetchUserData = async () => {
    try {
      const token = localStorage.getItem('token');
      const [postsRes, productsRes, ordersRes, sellerOrdersRes] = await Promise.all([
        axios.get(`http://localhost:5000/api/posts/user/${user.id}`),
        axios.get(`http://localhost:5000/api/products/seller/${user.id}`),
        axios.get('http://localhost:5000/api/orders/my-orders', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('http://localhost:5000/api/orders/seller-orders', { headers: { Authorization: `Bearer ${token}` } })
      ]);
      
      setPosts(postsRes.data);
      setProducts(productsRes.data);
      setOrders(ordersRes.data);
      setSellerOrders(sellerOrdersRes.data);
    } catch (error) {
      console.error('Error fetching user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePostUpdated = (updatedPost) => {
    setPosts(posts.map(p => p._id === updatedPost._id ? updatedPost : p));
  };

  const handlePostDeleted = (postId) => {
    setPosts(posts.filter(p => p._id !== postId));
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.put('http://localhost:5000/api/auth/profile', editForm, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Profile updated successfully!');
      setShowEditModal(false);
      window.location.reload();
    } catch (error){
      console.error('Error updating profile:', error);
      alert('Failed to update profile');
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/products/${productId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProducts(products.filter(p => p._id !== productId));
      alert('Product deleted successfully!');
    } catch (error) {
      console.error('Error deleting product:', error);
      alert('Failed to delete product');
    }
  };

  const handleUpdateOrderStatus = async (orderId, status) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:5000/api/orders/${orderId}/status`, 
        { orderStatus: status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      // Refresh seller orders
      const response = await axios.get('http://localhost:5000/api/orders/seller-orders', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSellerOrders(response.data);
      alert('Order status updated!');
    } catch (error) {
      console.error('Error updating order status:', error);
      alert('Failed to update order status');
    }
  };

  if (!user) {
    return <div className="container">Loading...</div>;
  }

  return (
    <div className="container">
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '30px' }}>
          <img 
            src={user.profilePhotoURL || 'https://via.placeholder.com/150'} 
            alt={user.name}
            style={{ 
              width: '150px', 
              height: '150px', 
              borderRadius: '50%',
              objectFit: 'cover',
              border: '3px solid #4CAF50'
            }}
          />
          
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '20px' }}>
              <h2 style={{ margin: 0 }}>{user.name}</h2>
              {user.role !== 'user' && (
                <span style={{ 
                  background: '#4CAF50', 
                  color: 'white', 
                  padding: '5px 15px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: 'bold'
                }}>
                  {user.role.toUpperCase()}
                </span>
              )}
              {user.isPrivate && (
                <span style={{ 
                  background: '#666', 
                  color: 'white', 
                  padding: '5px 15px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: 'bold'
                }}>
                  🔒 PRIVATE
                </span>
              )}
              <button 
                className="btn btn-secondary"
                onClick={() => setShowEditModal(true)}
                style={{ marginLeft: 'auto' }}
              >
                ✏️ Edit Profile
              </button>
            </div>

            <div style={{ display: 'flex', gap: '30px', marginBottom: '20px' }}>
              <div>
                <strong style={{ fontSize: '20px' }}>{posts.length}</strong>
                <span style={{ marginLeft: '5px', color: '#666' }}>posts</span>
              </div>
              <div>
                <strong style={{ fontSize: '20px' }}>{user.followers?.length || 0}</strong>
                <span style={{ marginLeft: '5px', color: '#666' }}>followers</span>
              </div>
              <div>
                <strong style={{ fontSize: '20px' }}>{user.following?.length || 0}</strong>
                <span style={{ marginLeft: '5px', color: '#666' }}>following</span>
              </div>
            </div>

            <div style={{ marginBottom: '15px' }}>
              <p style={{ color: '#666', fontSize: '14px', margin: 0 }}>{user.email}</p>
              {user.pincode && (
                <p style={{ color: '#666', fontSize: '14px', margin: '5px 0 0 0' }}>
                  📍 {user.pincode}
                </p>
              )}
              {user.website && (
                <p style={{ color: '#666', fontSize: '14px', margin: '5px 0 0 0' }}>
                  🔗 <a href={user.website} target="_blank" rel="noopener noreferrer">{user.website}</a>
                </p>
              )}
            </div>

            {user.bio && (
              <p>{user.bio}</p>
            )}
          </div>
        </div>
      </div>

      <div style={{ borderTop: '1px solid #ddd', margin: '20px 0' }}></div>

      {/* Tabs Navigation */}
      <div style={{ 
        display: 'flex', 
        gap: '10px', 
        marginBottom: '30px',
        borderBottom: '2px solid #efefef',
        paddingBottom: '0'
      }}>
        <TabButton 
          active={activeTab === 'posts'} 
          onClick={() => setActiveTab('posts')}
          icon="📝"
          label="Posts"
          count={posts.length}
        />
        <TabButton 
          active={activeTab === 'products'} 
          onClick={() => setActiveTab('products')}
          icon="🛍️"
          label="Products"
          count={products.length}
        />
        <TabButton 
          active={activeTab === 'purchases'} 
          onClick={() => setActiveTab('purchases')}
          icon="📦"
          label="Purchases"
          count={orders.length}
        />
        <TabButton 
          active={activeTab === 'sales'} 
          onClick={() => setActiveTab('sales')}
          icon="💰"
          label="Sales"
          count={sellerOrders.length}
        />
      </div>

      {/* Tab Content */}
      {loading ? (
        <div className="card" style={{ padding: '40px', textAlign: 'center' }}>
          <div>Loading...</div>
        </div>
      ) : (
        <>
          {/* Posts Tab */}
          {activeTab === 'posts' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h3 style={{ margin: 0 }}>Your Posts</h3>
              </div>
              {posts.length === 0 ? (
                <div className="card" style={{ padding: '40px', textAlign: 'center' }}>
                  <p style={{ color: '#666', margin: 0 }}>
                    You haven't posted anything yet. Share your nature experiences!
                  </p>
                </div>
              ) : (
                posts.map(post => (
                  <PostCard
                    key={post._id}
                    post={post}
                    onPostUpdated={handlePostUpdated}
                    onPostDeleted={handlePostDeleted}
                  />
                ))
              )}
            </div>
          )}

          {/* Products Tab */}
          {activeTab === 'products' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h3 style={{ margin: 0 }}>Your Products</h3>
                <Link to="/create-product">
                  <button className="btn btn-primary">+ List New Product</button>
                </Link>
              </div>
              {products.length === 0 ? (
                <div className="card" style={{ padding: '40px', textAlign: 'center' }}>
                  <p style={{ color: '#666', margin: '0 0 15px 0' }}>
                    You haven't listed any products yet.
                  </p>
                  <Link to="/create-product">
                    <button className="btn btn-primary">List Your First Product</button>
                  </Link>
                </div>
              ) : (
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                  gap: '20px'
                }}>
                  {products.map(product => (
                    <ProductCard 
                      key={product._id} 
                      product={product} 
                      onDelete={handleDeleteProduct}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Purchases Tab */}
          {activeTab === 'purchases' && (
            <div>
              <h3 style={{ marginBottom: '20px' }}>Your Purchases</h3>
              {orders.length === 0 ? (
                <div className="card" style={{ padding: '40px', textAlign: 'center' }}>
                  <p style={{ color: '#666', margin: '0 0 15px 0' }}>
                    You haven't placed any orders yet.
                  </p>
                  <Link to="/marketplace">
                    <button className="btn btn-primary">Browse Marketplace</button>
                  </Link>
                </div>
              ) : (
                orders.map(order => (
                  <OrderCard key={order._id} order={order} type="purchase" />
                ))
              )}
            </div>
          )}

          {/* Sales Tab */}
          {activeTab === 'sales' && (
            <div>
              <h3 style={{ marginBottom: '20px' }}>Your Sales</h3>
              {sellerOrders.length === 0 ? (
                <div className="card" style={{ padding: '40px', textAlign: 'center' }}>
                  <p style={{ color: '#666', margin: 0 }}>
                    No sales yet. List products to start selling!
                  </p>
                </div>
              ) : (
                sellerOrders.map(order => (
                  <OrderCard 
                    key={order._id} 
                    order={order} 
                    type="sale"
                    onUpdateStatus={handleUpdateOrderStatus}
                  />
                ))
              )}
            </div>
          )}
        </>
      )}

      {/* Edit Profile Modal */}
      {showEditModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.7)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000,
          padding: '20px',
          overflowY: 'auto'
        }}>
          <div className="card" style={{ 
            width: '100%', 
            maxWidth: '600px', 
            padding: '30px',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            <h2 style={{ marginBottom: '20px' }}>Edit Profile</h2>
            <form onSubmit={handleUpdateProfile}>
              <div className="form-group">
                <label>Name</label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Bio</label>
                <textarea
                  value={editForm.bio}
                  onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                  rows="4"
                  placeholder="Tell us about yourself..."
                />
              </div>

              <div className="form-group">
                <label>Profile Photo URL</label>
                <input
                  type="text"
                  value={editForm.profilePhotoURL}
                  onChange={(e) => setEditForm({ ...editForm, profilePhotoURL: e.target.value })}
                  placeholder="https://example.com/photo.jpg"
                />
              </div>

              <div className="form-group">
                <label>Website</label>
                <input
                  type="text"
                  value={editForm.website}
                  onChange={(e) => setEditForm({ ...editForm, website: e.target.value })}
                  placeholder="https://yourwebsite.com"
                />
              </div>

              <div className="form-group">
                <label>Pincode</label>
                <input
                  type="text"
                  value={editForm.pincode}
                  onChange={(e) => setEditForm({ ...editForm, pincode: e.target.value })}
                  placeholder="e.g., 110001"
                />
              </div>

              <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <input
                  type="checkbox"
                  id="isPrivate"
                  checked={editForm.isPrivate}
                  onChange={(e) => setEditForm({ ...editForm, isPrivate: e.target.checked })}
                  style={{ width: 'auto' }}
                />
                <label htmlFor="isPrivate" style={{ margin: 0 }}>
                  🔒 Private Account (Followers need approval)
                </label>
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Save Changes
                </button>
                <button 
                  type="button" 
                  className="btn"
                  onClick={() => setShowEditModal(false)}
                  style={{ flex: 1 }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
