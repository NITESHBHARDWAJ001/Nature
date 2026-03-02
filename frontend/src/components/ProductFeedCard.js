import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const ProductFeedCard = ({ product }) => {
  const navigate = useNavigate();

  const handleBuyNow = async () => {
    try {
      await axios.post('http://localhost:5000/api/cart', {
        productId: product._id,
        quantity: 1
      });
      
      // Show success message
      alert('✅ Product added to cart!');
      
      // Navigate to cart
      navigate('/cart');
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert(error.response?.data?.error || 'Failed to add to cart. Please login first.');
    }
  };

  const handleViewMore = () => {
    navigate(`/product/${product._id}`);
  };

  // Format price
  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  // Truncate description
  const truncateText = (text, maxLength = 120) => {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  // Get stock badge
  const getStockBadge = () => {
    if (product.stock === 0) {
      return <span className="badge badge-danger">Out of Stock</span>;
    } else if (product.stock < 10) {
      return <span className="badge badge-warning">Only {product.stock} left</span>;
    }
    return <span className="badge badge-success">In Stock</span>;
  };

  return (
    <div className="product-feed-card card">
      {/* Product badge */}
      <div style={{ 
        padding: '8px 15px', 
        background: 'linear-gradient(135deg, #4CAF50 0%, #2e7d32 100%)',
        borderRadius: '8px 8px 0 0',
        marginBottom: '10px',
        fontSize: '14px',
        color: 'white',
        fontWeight: 'bold',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <span>🛍️ PRODUCT</span>
        {getStockBadge()}
      </div>

      {/* Seller info */}
      <div className="post-header">
        <Link 
          to={`/user/${product.sellerId?._id}`} 
          style={{ display: 'flex', alignItems: 'center', textDecoration: 'none', color: 'inherit' }}
        >
          <img 
            src={product.sellerId?.profilePhotoURL || 'https://via.placeholder.com/40'} 
            alt={product.sellerId?.name}
          />
          <div>
            <h3>{product.sellerId?.name}</h3>
            <span style={{ fontSize: '12px', color: '#666' }}>
              {new Date(product.createdAt).toLocaleDateString()}
            </span>
            <span style={{ 
              marginLeft: '10px', 
              fontSize: '12px', 
              color: '#4CAF50',
              fontWeight: 'bold' 
            }}>
              #{product.category}
            </span>
          </div>
        </Link>
      </div>

      {/* Product image */}
      {product.images && product.images.length > 0 && (
        <div style={{ position: 'relative', overflow: 'hidden', borderRadius: '8px' }}>
          <img 
            src={product.images[0]} 
            alt={product.name} 
            className="post-image"
            style={{ 
              height: '250px', 
              objectFit: 'cover',
              cursor: 'pointer'
            }}
            onClick={handleViewMore}
          />
        </div>
      )}

      {/* Product details */}
      <div style={{ padding: '15px 0' }}>
        <h2 style={{ 
          fontSize: '22px', 
          fontWeight: 'bold', 
          color: '#2e7d32',
          marginBottom: '10px',
          cursor: 'pointer'
        }}
        onClick={handleViewMore}>
          {product.name}
        </h2>
        
        <div style={{ 
          fontSize: '28px', 
          fontWeight: 'bold', 
          color: '#4CAF50',
          marginBottom: '10px'
        }}>
          {formatPrice(product.price)}
        </div>

        <p style={{ 
          color: '#666', 
          lineHeight: '1.6',
          marginBottom: '15px' 
        }}>
          {truncateText(product.description)}
        </p>

        {/* Tags */}
        {product.tags && product.tags.length > 0 && (
          <div style={{ marginBottom: '15px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {product.tags.slice(0, 5).map((tag, index) => (
              <span 
                key={index}
                style={{
                  backgroundColor: '#e8f5e9',
                  color: '#2e7d32',
                  padding: '4px 12px',
                  borderRadius: '16px',
                  fontSize: '12px',
                  fontWeight: '500'
                }}
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Action buttons */}
      <div className="product-actions" style={{ 
        display: 'flex', 
        gap: '12px',
        borderTop: '1px solid #e0e0e0',
        paddingTop: '15px'
      }}>
        <button 
          className="btn btn-secondary"
          onClick={handleViewMore}
          style={{ flex: 1 }}
        >
          📋 View Details
        </button>
        <button 
          className="btn btn-primary"
          onClick={handleBuyNow}
          style={{ 
            flex: 1,
            background: 'linear-gradient(135deg, #4CAF50 0%, #2e7d32 100%)',
            border: 'none',
            fontWeight: 'bold',
            fontSize: '16px'
          }}
          disabled={product.stock === 0}
        >
          🛒 Buy Now
        </button>
      </div>
    </div>
  );
};

export default ProductFeedCard;
