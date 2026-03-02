const Post = require('../models/Post');
const Product = require('../models/Product');
const { cacheGet, cacheSet, cacheDel } = require('../config/redis');

// Create post
exports.createPost = async (req, res) => {
  try {
    const { caption, imageURL, category } = req.body;

    const post = new Post({
      userId: req.userId,
      caption,
      imageURL,
      category
    });

    await post.save();
    await post.populate('userId', 'name profilePhotoURL');

    // Invalidate feed cache when new post is created
    await cacheDel('feed:latest');

    res.status(201).json({ message: 'Post created successfully', post });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get global feed with Redis caching
exports.getFeed = async (req, res) => {
  try {
    // Check cache first
    const cachedFeed = await cacheGet('feed:latest');
    if (cachedFeed) {
      console.log('Serving feed from Redis cache');
      return res.json(cachedFeed);
    }

    // Cache miss - fetch from MongoDB
    console.log('Cache miss - fetching feed from MongoDB');
    const posts = await Post.find()
      .sort({ createdAt: -1 })
      .populate('userId', 'name profilePhotoURL')
      .populate('comments.userId', 'name profilePhotoURL');
    
    // Store in cache with 60 second TTL
    await cacheSet('feed:latest', posts, 60);
    
    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get unified social feed (posts + products) with Redis caching
exports.getSocialFeed = async (req, res) => {
  try {
    // Check cache first
    const cachedSocialFeed = await cacheGet('feed:social');
    if (cachedSocialFeed) {
      console.log('Serving social feed from Redis cache');
      return res.json(cachedSocialFeed);
    }

    // Cache miss - fetch from MongoDB
    console.log('Cache miss - fetching social feed from MongoDB');
    
    // Fetch posts and products in parallel
    const [posts, products] = await Promise.all([
      Post.find()
        .sort({ createdAt: -1 })
        .populate('userId', 'name profilePhotoURL')
        .populate('comments.userId', 'name profilePhotoURL'),
      Product.find({ isAvailable: true })
        .sort({ createdAt: -1 })
        .populate('sellerId', 'name profilePhotoURL')
        .limit(20) // Limit products to avoid overwhelming the feed
    ]);

    // Tag items with type for frontend differentiation
    const taggedPosts = posts.map(post => ({
      ...post.toObject(),
      itemType: 'post'
    }));

    const taggedProducts = products.map(product => ({
      ...product.toObject(),
      itemType: 'product'
    }));

    // Merge and sort by creation date
    const socialFeed = [...taggedPosts, ...taggedProducts].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );

    // Store in cache with 60 second TTL
    await cacheSet('feed:social', socialFeed, 60);
    
    res.json(socialFeed);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get post by ID
exports.getPostById = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('userId', 'name profilePhotoURL')
      .populate('comments.userId', 'name profilePhotoURL');
    
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }
    
    res.json(post);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Like post
exports.likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const likeIndex = post.likes.indexOf(req.userId);
    
    if (likeIndex > -1) {
      // Unlike
      post.likes.splice(likeIndex, 1);
    } else {
      // Like
      post.likes.push(req.userId);
    }

    await post.save();
    
    // Invalidate feed cache on like/unlike
    await cacheDel('feed:latest');
    
    res.json({ message: 'Post updated', likes: post.likes });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Comment on post
exports.commentOnPost = async (req, res) => {
  try {
    const { text } = req.body;
    const post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    post.comments.push({
      userId: req.userId,
      text
    });

    await post.save();
    await post.populate('comments.userId', 'name profilePhotoURL');

    // Invalidate feed cache on new comment
    await cacheDel('feed:latest');

    res.json({ message: 'Comment added', comments: post.comments });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete post
exports.deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    // Check if user owns the post or is admin
    if (post.userId.toString() !== req.userId.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to delete this post' });
    }

    await Post.findByIdAndDelete(req.params.id);
    
    // Invalidate feed cache on post deletion
    await cacheDel('feed:latest');
    
    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get posts by user ID
exports.getPostsByUser = async (req, res) => {
  try {
    const posts = await Post.find({ userId: req.params.userId })
      .sort({ createdAt: -1 })
      .populate('userId', 'name profilePhotoURL')
      .populate('comments.userId', 'name profilePhotoURL');
    
    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Repost/Share post
exports.repostPost = async (req, res) => {
  try {
    const { repostCaption } = req.body;
    const originalPost = await Post.findById(req.params.id);

    if (!originalPost) {
      return res.status(404).json({ error: 'Post not found' });
    }

    // Create repost
    const repost = new Post({
      userId: req.userId,
      caption: originalPost.caption,
      imageURL: originalPost.imageURL,
      category: originalPost.category,
      isRepost: true,
      originalPostId: originalPost._id,
      repostCaption
    });

    await repost.save();
    
    // Add user to shares
    if (!originalPost.shares.includes(req.userId)) {
      originalPost.shares.push(req.userId);
      await originalPost.save();
    }

    await repost.populate('userId', 'name profilePhotoURL');
    await repost.populate('originalPostId');

    res.status(201).json({ 
      message: 'Post reposted successfully', 
      post: repost 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
