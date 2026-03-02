import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const Cart = () => {
  const navigate = useNavigate();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/cart', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCart(response.data);
    } catch (error) {
      console.error('Error fetching cart:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (productId, quantity) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        'http://localhost:5000/api/cart/update',
        { productId, quantity },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchCart();
    } catch (error) {
      console.error('Error updating quantity:', error);
      alert(error.response?.data?.error || 'Failed to update quantity');
    }
  };

  const removeItem = async (productId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/cart/remove/${productId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchCart();
    } catch (error) {
      console.error('Error removing item:', error);
    }
  };

  const clearCart = async () => {
    if (!window.confirm('Clear all items from cart?')) return;
    
    try {
      const token = localStorage.getItem('token');
      await axios.delete('http://localhost:5000/api/cart/clear', {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchCart();
    } catch (error) {
      console.error('Error clearing cart:', error);
    }
  };

  const calculateTotal = () => {
    if (!cart || !cart.items) return 0;
    return cart.items.reduce((sum, item) => {
      return sum + (item.productId?.price || 0) * item.quantity;
    }, 0);
  };

  const calculateShipping = () => {
    if (!cart || !cart.items) return 0;
    return cart.items.reduce((sum, item) => {
      if (item.productId?.shippingInfo?.freeShipping) return sum;
      return sum + (item.productId?.shippingInfo?.shippingCost || 0);
    }, 0);
  };

  if (loading) {
    return (
      <div className="container" style={{ textAlign: 'center', padding: '50px' }}>
        Loading cart...
      </div>
    );
  }

  const subtotal = calculateTotal();
  const shipping = calculateShipping();
  const tax = subtotal * 0.18;
  const total = subtotal + shipping + tax;

  return (
    <div className="container" style={{ maxWidth: '1200px', padding: '20px' }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '30px'
      }}>
        <h1 style={{ fontSize: '32px', fontWeight: 'bold' }}>🛒 Shopping Cart</h1>
        {cart?.items?.length > 0 && (
          <button
            onClick={clearCart}
            style={{
              padding: '10px 20px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: '#f44336',
              color: 'white',
              cursor: 'pointer'
            }}
          >
            Clear Cart
          </button>
        )}
      </div>

      {!cart || cart.items.length === 0 ? (
        <div style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          padding: '50px',
          textAlign: 'center',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
        }}>
          <h2 style={{ marginBottom: '20px' }}>Your cart is empty</h2>
          <Link to="/marketplace">
            <button className="btn btn-primary">Browse Products</button>
          </Link>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: '2fr 1fr',
          gap: '30px'
        }}>
          {/* Cart Items */}
          <div>
            {cart.items.map((item) => (
              <div
                key={item.productId?._id}
                style={{
                  backgroundColor: 'white',
                  borderRadius: '12px',
                  padding: '20px',
                  marginBottom: '15px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                  display: 'flex',
                  gap: '20px'
                }}
              >
                <Link to={`/product/${item.productId?._id}`}>
                  <img
                    src={item.productId?.images?.[0] || 'https://via.placeholder.com/120'}
                    alt={item.productId?.name}
                    style={{
                      width: '120px',
                      height: '120px',
                      objectFit: 'cover',
                      borderRadius: '8px'
                    }}
                  />
                </Link>

                <div style={{ flex: 1 }}>
                  <Link
                    to={`/product/${item.productId?._id}`}
                    style={{ textDecoration: 'none', color: 'inherit' }}
                  >
                    <h3 style={{ fontSize: '18px', marginBottom: '8px' }}>
                      {item.productId?.name}
                    </h3>
                  </Link>

                  <p style={{ color: '#666', fontSize: '14px', marginBottom: '10px' }}>
                    Sold by: {item.productId?.sellerId?.name}
                  </p>

                  <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#2e7d32', marginBottom: '15px' }}>
                    ₹{item.productId?.price?.toLocaleString()}
                  </div>

                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <label style={{ fontSize: '14px', color: '#666' }}>Quantity:</label>
                    <input
                      type="number"
                      min="1"
                      max={item.productId?.stock}
                      value={item.quantity}
                      onChange={(e) => updateQuantity(item.productId._id, Number(e.target.value))}
                      style={{
                        width: '70px',
                        padding: '5px 10px',
                        borderRadius: '5px',
                        border: '1px solid #ddd'
                      }}
                    />
                    <button
                      onClick={() => removeItem(item.productId._id)}
                      style={{
                        padding: '5px 15px',
                        borderRadius: '5px',
                        border: 'none',
                        backgroundColor: '#f44336',
                        color: 'white',
                        cursor: 'pointer',
                        marginLeft: 'auto'
                      }}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div>
            <div style={{
              backgroundColor: 'white',
              borderRadius: '12px',
              padding: '25px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              position: 'sticky',
              top: '20px'
            }}>
              <h2 style={{ fontSize: '24px', marginBottom: '20px' }}>Order Summary</h2>

              <div style={{ marginBottom: '15px' }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: '10px',
                  color: '#666'
                }}>
                  <span>Subtotal ({cart.items.length} items):</span>
                  <span>₹{subtotal.toLocaleString()}</span>
                </div>

                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: '10px',
                  color: '#666'
                }}>
                  <span>Shipping:</span>
                  <span>₹{shipping.toLocaleString()}</span>
                </div>

                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: '15px',
                  paddingBottom: '15px',
                  borderBottom: '1px solid #e0e0e0',
                  color: '#666'
                }}>
                  <span>Tax (18% GST):</span>
                  <span>₹{tax.toFixed(2)}</span>
                </div>

                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '20px',
                  fontWeight: 'bold',
                  marginBottom: '20px'
                }}>
                  <span>Total:</span>
                  <span style={{ color: '#2e7d32' }}>₹{total.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={() => navigate('/checkout')}
                className="btn btn-primary"
                style={{
                  width: '100%',
                  padding: '15px',
                  fontSize: '16px',
                  fontWeight: 'bold'
                }}
              >
                Proceed to Checkout
              </button>

              <Link to="/marketplace">
                <button
                  className="btn"
                  style={{
                    width: '100%',
                    padding: '12px',
                    marginTop: '10px',
                    fontSize: '14px'
                  }}
                >
                  Continue Shopping
                </button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
