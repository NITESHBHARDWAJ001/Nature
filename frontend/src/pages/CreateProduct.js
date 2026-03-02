import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const CreateProduct = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: 'eco-products',
    stock: '',
    images: [''],
    tags: '',
    freeShipping: false,
    shippingCost: ''
  });

  const categories = [
    { value: 'eco-products', label: 'Eco Products' },
    { value: 'plants', label: 'Plants' },
    { value: 'seeds', label: 'Seeds' },
    { value: 'gardening-tools', label: 'Gardening Tools' },
    { value: 'organic-food', label: 'Organic Food' },
    { value: 'handicrafts', label: 'Handicrafts' },
    { value: 'recycled-products', label: 'Recycled Products' },
    { value: 'other', label: 'Other' }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();

    const productData = {
      name: formData.name,
      description: formData.description,
      price: Number(formData.price),
      category: formData.category,
      stock: Number(formData.stock),
      images: formData.images.filter(img => img.trim() !== ''),
      tags: formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag !== ''),
      shippingInfo: {
        freeShipping: formData.freeShipping,
        shippingCost: formData.freeShipping ? 0 : Number(formData.shippingCost)
      }
    };

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        'http://localhost:5000/api/products',
        productData,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Create a post for the product
      await axios.post(
        'http://localhost:5000/api/posts',
        {
          caption: `🛍️ New Product: ${formData.name}\n\n${formData.description}\n\nPrice: ₹${formData.price}\n\n#marketplace #forsale`,
          imageURL: formData.images[0] || '',
          category: 'product'
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert('Product created successfully!');
      navigate(`/product/${response.data.product._id}`);
    } catch (error) {
      console.error('Error creating product:', error);
      alert(error.response?.data?.error || 'Failed to create product');
    }
  };

  const addImageField = () => {
    setFormData({
      ...formData,
      images: [...formData.images, '']
    });
  };

  const updateImage = (index, value) => {
    const newImages = [...formData.images];
    newImages[index] = value;
    setFormData({ ...formData, images: newImages });
  };

  const removeImage = (index) => {
    const newImages = formData.images.filter((_, i) => i !== index);
    setFormData({ ...formData, images: newImages });
  };

  return (
    <div className="container" style={{ maxWidth: '800px', padding: '20px' }}>
      <h1 style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '30px' }}>
        🛍️ Sell a Product
      </h1>

      <div style={{
        backgroundColor: 'white',
        borderRadius: '12px',
        padding: '30px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Product Name *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g., Organic Seeds Pack"
            />
          </div>

          <div className="form-group">
            <label>Description *</label>
            <textarea
              required
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe your product in detail..."
              style={{ minHeight: '120px', resize: 'vertical' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <div className="form-group">
              <label>Price (₹) *</label>
              <input
                type="number"
                required
                min="0"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                placeholder="0"
              />
            </div>

            <div className="form-group">
              <label>Stock Quantity *</label>
              <input
                type="number"
                required
                min="0"
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                placeholder="0"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Category *</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            >
              {categories.map(cat => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Product Images (URLs)</label>
            {formData.images.map((img, index) => (
              <div key={index} style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                <input
                  type="url"
                  value={img}
                  onChange={(e) => updateImage(index, e.target.value)}
                  placeholder="https://example.com/image.jpg"
                  style={{ flex: 1 }}
                />
                {formData.images.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    style={{
                      padding: '0 15px',
                      borderRadius: '5px',
                      border: 'none',
                      backgroundColor: '#f44336',
                      color: 'white',
                      cursor: 'pointer'
                    }}
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={addImageField}
              style={{
                marginTop: '10px',
                padding: '8px 15px',
                borderRadius: '5px',
                border: '1px solid #2e7d32',
                backgroundColor: 'white',
                color: '#2e7d32',
                cursor: 'pointer'
              }}
            >
              + Add Image
            </button>
          </div>

          <div className="form-group">
            <label>Tags (comma separated)</label>
            <input
              type="text"
              value={formData.tags}
              onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              placeholder="organic, eco-friendly, sustainable"
            />
          </div>

          <div className="form-group">
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <input
                type="checkbox"
                checked={formData.freeShipping}
                onChange={(e) => setFormData({ ...formData, freeShipping: e.target.checked })}
                style={{ width: 'auto' }}
              />
              Free Shipping
            </label>
          </div>

          {!formData.freeShipping && (
            <div className="form-group">
              <label>Shipping Cost (₹)</label>
              <input
                type="number"
                min="0"
                value={formData.shippingCost}
                onChange={(e) => setFormData({ ...formData, shippingCost: e.target.value })}
                placeholder="0"
              />
            </div>
          )}

          <div style={{ display: 'flex', gap: '10px', marginTop: '30px' }}>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
              Create Product
            </button>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="btn"
              style={{ flex: 1 }}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateProduct;
