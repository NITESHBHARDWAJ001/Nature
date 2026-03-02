import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/orders/my-orders', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrders(response.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const cancelOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;

    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `http://localhost:5000/api/orders/${orderId}/cancel`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Order cancelled successfully');
      fetchOrders();
    } catch (error) {
      console.error('Error cancelling order:', error);
      alert(error.response?.data?.error || 'Failed to cancel order');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#ff9800',
      confirmed: '#2196f3',
      processing: '#9c27b0',
      shipped: '#00bcd4',
      delivered: '#4caf50',
      cancelled: '#f44336'
    };
    return colors[status] || '#999';
  };

  if (loading) {
    return (
      <div className="container" style={{ textAlign: 'center', padding: '50px' }}>
        Loading orders...
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: '1200px', padding: '20px' }}>
      <h1 style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '30px' }}>
        📦 My Orders
      </h1>

      {orders.length === 0 ? (
        <div style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          padding: '50px',
          textAlign: 'center',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
        }}>
          <h2 style={{ marginBottom: '20px' }}>No orders yet</h2>
          <Link to="/marketplace">
            <button className="btn btn-primary">Start Shopping</button>
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {orders.map((order) => (
            <div
              key={order._id}
              style={{
                backgroundColor: 'white',
                borderRadius: '12px',
                padding: '25px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
              }}
            >
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: '20px',
                flexWrap: 'wrap',
                gap: '15px'
              }}>
                <div>
                  <div style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '8px' }}>
                    Order #{order._id.slice(-8)}
                  </div>
                  <div style={{ fontSize: '14px', color: '#666' }}>
                    Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    })}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{
                    display: 'inline-block',
                    padding: '8px 16px',
                    borderRadius: '20px',
                    backgroundColor: getStatusColor(order.orderStatus) + '20',
                    color: getStatusColor(order.orderStatus),
                    fontWeight: 'bold',
                    fontSize: '14px',
                    marginBottom: '8px'
                  }}>
                    {order.orderStatus.toUpperCase()}
                  </div>
                  <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#2e7d32' }}>
                    ₹{order.totalAmount.toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Order Items */}
              <div style={{
                borderTop: '1px solid #f0f0f0',
                borderBottom: '1px solid #f0f0f0',
                padding: '20px 0',
                marginBottom: '20px'
              }}>
                {order.items.map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      gap: '15px',
                      marginBottom: idx < order.items.length - 1 ? '15px' : '0'
                    }}
                  >
                    <img
                      src={item.imageURL || 'https://via.placeholder.com/80'}
                      alt={item.name}
                      style={{
                        width: '80px',
                        height: '80px',
                        objectFit: 'cover',
                        borderRadius: '8px'
                      }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: '600', marginBottom: '5px' }}>
                        {item.name}
                      </div>
                      <div style={{ fontSize: '14px', color: '#666', marginBottom: '5px' }}>
                        Sold by: {item.sellerId?.name}
                      </div>
                      <div style={{ fontSize: '14px' }}>
                        Quantity: {item.quantity} × ₹{item.price.toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Shipping Address */}
              <div style={{ marginBottom: '20px' }}>
                <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>Shipping Address:</div>
                <div style={{ fontSize: '14px', color: '#666', lineHeight: '1.5' }}>
                  {order.shippingAddress.fullName}<br />
                  {order.shippingAddress.phone}<br />
                  {order.shippingAddress.addressLine1}
                  {order.shippingAddress.addressLine2 && `, ${order.shippingAddress.addressLine2}`}<br />
                  {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}
                </div>
              </div>

              {/* Payment Info */}
              <div style={{ display: 'flex', gap: '30px', marginBottom: '20px', flexWrap: 'wrap' }}>
                <div>
                  <span style={{ fontWeight: 'bold' }}>Payment Method: </span>
                  <span style={{ textTransform: 'uppercase' }}>{order.paymentMethod}</span>
                </div>
                <div>
                  <span style={{ fontWeight: 'bold' }}>Payment Status: </span>
                  <span style={{
                    color: order.paymentStatus === 'paid' ? '#4caf50' : '#ff9800',
                    fontWeight: '600'
                  }}>
                    {order.paymentStatus.toUpperCase()}
                  </span>
                </div>
                {order.trackingNumber && (
                  <div>
                    <span style={{ fontWeight: 'bold' }}>Tracking: </span>
                    <span>{order.trackingNumber}</span>
                  </div>
                )}
              </div>

              {/* Actions */}
              {['pending', 'confirmed', 'processing'].includes(order.orderStatus) && (
                <button
                  onClick={() => cancelOrder(order._id)}
                  style={{
                    padding: '10px 20px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: '#f44336',
                    color: 'white',
                    cursor: 'pointer',
                    fontWeight: '600'
                  }}
                >
                  Cancel Order
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrders;
