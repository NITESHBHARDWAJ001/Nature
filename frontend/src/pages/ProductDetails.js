import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [review, setReview] = useState({ rating: 5, comment: '' });

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:5000/api/products/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProduct(response.data);
    } catch (error) {
      console.error('Error fetching product:', error);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        'http://localhost:5000/api/cart/add',
        { productId: product._id, quantity },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Added to cart!');
      navigate('/cart');
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert(error.response?.data?.error || 'Failed to add to cart');
    }
  };

  const submitReview = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `http://localhost:5000/api/products/${id}/review`,
        review,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Review submitted!');
      setReview({ rating: 5, comment: '' });
      fetchProduct();
    } catch (error) {
      console.error('Error submitting review:', error);
      alert(error.response?.data?.error || 'Failed to submit review');
    }
  };

  if (loading) {
    return <div className="container" style={{ textAlign: 'center', padding: '50px' }}>Loading...</div>;
  }

  if (!product) {
    return <div className="container" style={{ textAlign: 'center', padding: '50px' }}>Product not found</div>;
  }

  const isSeller = user && product.sellerId._id === user.id;

  return (
    <div className="container" style={{ maxWidth: '1200px', padding: '20px' }}>
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '40px',
        marginBottom: '40px'
      }}>
        {/* Images */}
        <div>
          <div style={{
            backgroundColor: '#f5f5f5',
            borderRadius: '12px',
            overflow: 'hidden',
            marginBottom: '15px'
          }}>
            <img
              src={product.images[selectedImage] || 'https://via.placeholder.com/600'}
              alt={product.name}
              style={{
                width: '100%',
                aspectRatio: '1',
                objectFit: 'cover'
              }}
            />
          </div>
          
          {product.images.length > 1 && (
            <div style={{ display: 'flex', gap: '10px', overflowX: 'auto' }}>
              {product.images.map((img, idx) => (
                <img
                  key={idx}
                  src={img}
                  alt={`${product.name} ${idx + 1}`}
                  onClick={() => setSelectedImage(idx)}
                  style={{
                    width: '80px',
                    height: '80px',
                    objectFit: 'cover',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    border: selectedImage === idx ? '3px solid #2e7d32' : '2px solid #e0e0e0'
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <h1 style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '10px' }}>
            {product.name}
          </h1>

          <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <span style={{ color: '#ffa726', fontSize: '20px' }}>★</span>
              <span style={{ fontSize: '16px', fontWeight: '600' }}>
                {product.rating.toFixed(1)}
              </span>
              <span style={{ color: '#999', fontSize: '14px' }}>
                ({product.reviews.length} reviews)
              </span>
            </div>
            <span style={{
              padding: '5px 12px',
              borderRadius: '6px',
              backgroundColor: '#e8f5e9',
              color: '#2e7d32',
              fontSize: '13px',
              fontWeight: '600'
            }}>
              {product.category}
            </span>
          </div>

          <div style={{ fontSize: '36px', fontWeight: 'bold', color: '#2e7d32', marginBottom: '15px' }}>
            ₹{product.price.toLocaleString()}
          </div>

          <p style={{ fontSize: '15px', color: '#666', lineHeight: '1.6', marginBottom: '20px' }}>
            {product.description}
          </p>

          <div style={{
            backgroundColor: '#f5f5f5',
            padding: '15px',
            borderRadius: '8px',
            marginBottom: '20px'
          }}>
            <div style={{ marginBottom: '10px' }}>
              <strong>Seller:</strong>{' '}
              <Link to={`/user/${product.sellerId._id}`} style={{ color: '#2e7d32' }}>
                {product.sellerId.name}
              </Link>
            </div>
            <div style={{ marginBottom: '10px' }}>
              <strong>Stock:</strong>{' '}
              <span style={{ color: product.stock > 0 ? '#2e7d32' : '#f44336' }}>
                {product.stock > 0 ? `${product.stock} available` : 'Out of stock'}
              </span>
            </div>
            {product.shippingInfo && (
              <div>
                <strong>Shipping:</strong>{' '}
                {product.shippingInfo.freeShipping ? (
                  <span style={{ color: '#2e7d32', fontWeight: 'bold' }}>FREE</span>
                ) : (
                  <span>₹{product.shippingInfo.shippingCost}</span>
                )}
              </div>
            )}
          </div>

          {!isSeller && product.isAvailable && product.stock > 0 && (
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                Quantity:
              </label>
              <div style={{ display: 'flex', gap: '10px' }}>
                <input
                  type="number"
                  min="1"
                  max={product.stock}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.min(Number(e.target.value), product.stock))}
                  style={{
                    padding: '10px',
                    borderRadius: '8px',
                    border: '2px solid #e0e0e0',
                    width: '100px',
                    fontSize: '16px'
                  }}
                />
                <button
                  onClick={addToCart}
                  className="btn btn-primary"
                  style={{ flex: 1, padding: '12px', fontSize: '16px', fontWeight: 'bold' }}
                >
                  🛒 Add to Cart
                </button>
              </div>
            </div>
          )}

          {isSeller && (
            <div style={{
              backgroundColor: '#e3f2fd',
              padding: '15px',
              borderRadius: '8px',
              marginBottom: '20px'
            }}>
              <strong>This is your product</strong>
              <div style={{ marginTop: '10px' }}>
                <Link to={`/edit-product/${product._id}`}>
                  <button className="btn" style={{ marginRight: '10px' }}>
                    Edit Product
                  </button>
                </Link>
              </div>
            </div>
          )}

          {product.tags && product.tags.length > 0 && (
            <div style={{ marginTop: '20px' }}>
              <strong style={{ marginBottom: '10px', display: 'block' }}>Tags:</strong>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {product.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    style={{
                      padding: '5px 12px',
                      backgroundColor: '#e0e0e0',
                      borderRadius: '15px',
                      fontSize: '13px',
                      color: '#666'
                    }}
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Reviews Section */}
      <div style={{
        backgroundColor: 'white',
        borderRadius: '12px',
        padding: '30px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}>
        <h2 style={{ fontSize: '24px', marginBottom: '20px' }}>Reviews</h2>

        {!isSeller && (
          <div style={{
            backgroundColor: '#f5f5f5',
            padding: '20px',
            borderRadius: '8px',
            marginBottom: '30px'
          }}>
            <h3 style={{ fontSize: '18px', marginBottom: '15px' }}>Write a Review</h3>
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px' }}>Rating:</label>
              <select
                value={review.rating}
                onChange={(e) => setReview({ ...review, rating: Number(e.target.value) })}
                style={{ padding: '8px', borderRadius: '5px', border: '1px solid #ddd' }}
              >
                {[5, 4, 3, 2, 1].map(num => (
                  <option key={num} value={num}>{num} ★</option>
                ))}
              </select>
            </div>
            <textarea
              value={review.comment}
              onChange={(e) => setReview({ ...review, comment: e.target.value })}
              placeholder="Write your review..."
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: '8px',
                border: '1px solid #ddd',
                minHeight: '100px',
                marginBottom: '10px'
              }}
            />
            <button onClick={submitReview} className="btn btn-primary">
              Submit Review
            </button>
          </div>
        )}

        <div>
          {product.reviews.length === 0 ? (
            <p style={{ color: '#999' }}>No reviews yet</p>
          ) : (
            product.reviews.map((rev, idx) => (
              <div
                key={idx}
                style={{
                  padding: '15px',
                  borderBottom: '1px solid #e0e0e0',
                  marginBottom: '15px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                  <img
                    src={rev.userId?.profilePhotoURL || 'https://via.placeholder.com/40'}
                    alt={rev.userId?.name}
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      objectFit: 'cover'
                    }}
                  />
                  <div>
                    <div style={{ fontWeight: '600' }}>{rev.userId?.name}</div>
                    <div style={{ color: '#ffa726' }}>
                      {'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}
                    </div>
                  </div>
                </div>
                <p style={{ color: '#666', marginLeft: '50px' }}>{rev.comment}</p>
                <div style={{ fontSize: '12px', color: '#999', marginLeft: '50px', marginTop: '5px' }}>
                  {new Date(rev.createdAt).toLocaleDateString()}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
