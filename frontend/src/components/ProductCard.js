import React from 'react';
import { Link } from 'react-router-dom';

const ProductCard = ({ product }) => {
  return (
    <Link to={`/product/${product._id}`} style={{ textDecoration: 'none' }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '12px',
        overflow: 'hidden',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        transition: 'transform 0.2s, box-shadow 0.2s',
        cursor: 'pointer',
        height: '100%',
        display: 'flex',
        flexDirection: 'column'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)';
      }}
      >
        <div style={{ 
          position: 'relative',
          paddingTop: '100%',
          overflow: 'hidden',
          backgroundColor: '#f5f5f5'
        }}>
          <img
            src={product.images?.[0] || 'https://via.placeholder.com/300'}
            alt={product.name}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover'
            }}
          />
          {!product.isAvailable && (
            <div style={{
              position: 'absolute',
              top: '10px',
              left: '10px',
              backgroundColor: '#f44336',
              color: 'white',
              padding: '5px 10px',
              borderRadius: '5px',
              fontSize: '12px',
              fontWeight: 'bold'
            }}>
              Out of Stock
            </div>
          )}
          {product.stock < 10 && product.isAvailable && (
            <div style={{
              position: 'absolute',
              top: '10px',
              left: '10px',
              backgroundColor: '#ff9800',
              color: 'white',
              padding: '5px 10px',
              borderRadius: '5px',
              fontSize: '12px',
              fontWeight: 'bold'
            }}>
              Only {product.stock} left
            </div>
          )}
        </div>

        <div style={{ padding: '15px', flex: 1, display: 'flex', flexDirection: 'column' }}>
          <h3 style={{
            fontSize: '16px',
            fontWeight: '600',
            color: '#262626',
            marginBottom: '8px',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap'
          }}>
            {product.name}
          </h3>

          <p style={{
            fontSize: '13px',
            color: '#8e8e8e',
            marginBottom: '10px',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical'
          }}>
            {product.description}
          </p>

          <div style={{ marginTop: 'auto' }}>
            <div style={{
              fontSize: '20px',
              fontWeight: 'bold',
              color: '#2e7d32',
              marginBottom: '8px'
            }}>
              ₹{product.price.toLocaleString()}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span style={{ color: '#ffa726', fontSize: '14px' }}>★</span>
                <span style={{ fontSize: '13px', color: '#666' }}>
                  {product.rating.toFixed(1)}
                </span>
              </div>
              {product.shippingInfo?.freeShipping && (
                <span style={{
                  fontSize: '11px',
                  backgroundColor: '#e8f5e9',
                  color: '#2e7d32',
                  padding: '3px 8px',
                  borderRadius: '4px',
                  fontWeight: '600'
                }}>
                  FREE SHIPPING
                </span>
              )}
            </div>

            <div style={{
              fontSize: '12px',
              color: '#999',
              marginTop: '8px'
            }}>
              by {product.sellerId?.name || 'Seller'}
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
