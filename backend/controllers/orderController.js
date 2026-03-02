const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

// Create order from cart
exports.createOrder = async (req, res) => {
  try {
    const { shippingAddress, paymentMethod } = req.body;

    const cart = await Cart.findOne({ userId: req.userId })
      .populate('items.productId');

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' });
    }

    // Validate stock and prepare order items
    const orderItems = [];
    let totalAmount = 0;
    let shippingCost = 0;

    for (const item of cart.items) {
      const product = item.productId;

      if (!product.isAvailable) {
        return res.status(400).json({ error: `${product.name} is no longer available` });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({ error: `Insufficient stock for ${product.name}` });
      }

      const itemTotal = product.price * item.quantity;
      totalAmount += itemTotal;

      if (!product.shippingInfo?.freeShipping) {
        shippingCost += product.shippingInfo?.shippingCost || 0;
      }

      orderItems.push({
        productId: product._id,
        sellerId: product.sellerId,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        imageURL: product.images[0] || ''
      });

      // Reduce stock
      product.stock -= item.quantity;
      await product.save();
    }

    // Calculate tax (18% GST)
    const taxAmount = totalAmount * 0.18;
    const finalTotal = totalAmount + shippingCost + taxAmount;

    const order = new Order({
      userId: req.userId,
      items: orderItems,
      shippingAddress,
      paymentMethod,
      totalAmount: finalTotal,
      shippingCost,
      taxAmount,
      paymentStatus: paymentMethod === 'cod' ? 'pending' : 'pending',
      orderStatus: 'pending'
    });

    await order.save();

    // Clear cart
    cart.items = [];
    await cart.save();

    const populatedOrder = await Order.findById(order._id)
      .populate('userId', 'name email phone')
      .populate('items.productId')
      .populate('items.sellerId', 'name email');

    res.status(201).json({
      message: 'Order placed successfully',
      order: populatedOrder
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get user orders
exports.getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.userId })
      .populate('items.productId', 'name images')
      .populate('items.sellerId', 'name profilePhotoURL')
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get seller orders
exports.getSellerOrders = async (req, res) => {
  try {
    const orders = await Order.find({ 'items.sellerId': req.userId })
      .populate('userId', 'name email phone')
      .populate('items.productId', 'name images')
      .sort({ createdAt: -1 });

    // Filter items to only show seller's products
    const filteredOrders = orders.map(order => {
      const sellerItems = order.items.filter(
        item => item.sellerId.toString() === req.userId.toString()
      );

      return {
        ...order.toObject(),
        items: sellerItems
      };
    });

    res.json(filteredOrders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get order by ID
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('userId', 'name email phone')
      .populate('items.productId')
      .populate('items.sellerId', 'name email');

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Check if user is buyer or seller
    const isBuyer = order.userId._id.toString() === req.userId.toString();
    const isSeller = order.items.some(
      item => item.sellerId._id.toString() === req.userId.toString()
    );

    if (!isBuyer && !isSeller && req.userRole !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to view this order' });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update order status (seller)
exports.updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus, trackingNumber } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Check if user is seller for any item in the order
    const isSeller = order.items.some(
      item => item.sellerId.toString() === req.userId.toString()
    );

    if (!isSeller && req.userRole !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to update this order' });
    }

    if (orderStatus) order.orderStatus = orderStatus;
    if (trackingNumber) order.trackingNumber = trackingNumber;

    order.updatedAt = Date.now();
    await order.save();

    res.json({
      message: 'Order updated successfully',
      order
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Cancel order
exports.cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('items.productId');

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Only buyer can cancel
    if (order.userId.toString() !== req.userId.toString()) {
      return res.status(403).json({ error: 'Not authorized to cancel this order' });
    }

    // Can only cancel if not shipped
    if (['shipped', 'delivered'].includes(order.orderStatus)) {
      return res.status(400).json({ error: 'Cannot cancel shipped or delivered orders' });
    }

    // Restore stock
    for (const item of order.items) {
      const product = await Product.findById(item.productId);
      if (product) {
        product.stock += item.quantity;
        await product.save();
      }
    }

    order.orderStatus = 'cancelled';
    order.paymentStatus = 'refunded';
    order.updatedAt = Date.now();
    await order.save();

    res.json({
      message: 'Order cancelled successfully',
      order
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
