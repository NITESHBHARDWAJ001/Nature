# Nature Social Community Web App 🌿

A full-stack MERN (MongoDB, Express, React, Node.js) social networking platform focused on nature conservation, cleanup events, and environmental awareness.

## Features ✨

### User Authentication
- JWT-based signup and login
- Protected routes
- User profiles with bio, pincode, and profile photos
- Role-based access (user, NGO, admin)

### Social Media Posts
- Create posts with captions and images
- Categories: nature, cleanup, wellness, awareness, event
- Like and comment on posts
- Delete own posts
- Global feed sorted by newest first

### Realtime Chat System (Socket.io)
- **Public Chatrooms**: Anyone can join instantly
- **Private Chatrooms**: Join requests require approval
- **Location-based Chatrooms**: Only visible to users with same pincode
- Realtime messaging with message history
- Event-linked chatrooms

### Direct Messaging
- 1-to-1 private conversations
- Realtime messaging via Socket.io
- Conversation history stored in database

### Events & Campaigns
- Create and join events
- Auto-create linked chatroom for each event
- NGO-verified events
- Event participant tracking

### Admin Controls
- Delete any post
- Ban/unban users
- Approve NGO accounts

---

## Tech Stack 🛠️

**Backend:**
- Node.js + Express
- MongoDB + Mongoose
- Socket.io (realtime communication)
- JWT authentication
- bcryptjs (password hashing)

**Frontend:**
- React 18 (functional components & hooks)
- React Router v6
- Axios (API calls)
- Socket.io-client
- Context API (state management)

---

## Project Structure 📁

```
Nature/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── postController.js
│   │   ├── chatroomController.js
│   │   ├── directMessageController.js
│   │   ├── eventController.js
│   │   └── adminController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── admin.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Post.js
│   │   ├── Chatroom.js
│   │   ├── Message.js
│   │   ├── DirectMessage.js
│   │   └── Event.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── postRoutes.js
│   │   ├── chatroomRoutes.js
│   │   ├── directMessageRoutes.js
│   │   ├── eventRoutes.js
│   │   └── adminRoutes.js
│   ├── socket/
│   │   └── socketHandler.js
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── CreatePostModal.js
    │   │   ├── Navbar.js
    │   │   ├── PostCard.js
    │   │   └── PrivateRoute.js
    │   ├── context/
    │   │   ├── AuthContext.js
    │   │   └── SocketContext.js
    │   ├── pages/
    │   │   ├── ChatroomList.js
    │   │   ├── ChatroomPage.js
    │   │   ├── DirectMessagePage.js
    │   │   ├── EventList.js
    │   │   ├── Home.js
    │   │   ├── Login.js
    │   │   ├── Profile.js
    │   │   └── Signup.js
    │   ├── App.css
    │   ├── App.js
    │   ├── index.css
    │   └── index.js
    ├── .gitignore
    └── package.json
```

---

## Installation & Setup 🚀

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### 1. Clone or Navigate to Project

```bash
cd e:\Nature
```

### 2. Backend Setup

```bash
# Navigate to backend folder
cd backend

# Install dependencies
npm install

# Create .env file
copy .env.example .env
```

**Edit `.env` file:**
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/nature-community
JWT_SECRET=your_secure_random_jwt_secret_here
```

**Important:** If using MongoDB Atlas (cloud), replace `MONGODB_URI` with your connection string.

### 3. Frontend Setup

```bash
# Navigate to frontend folder (from Nature directory)
cd frontend

# Install dependencies
npm install
```

---

## Running the Application 🎯

### Option 1: Run Both Servers Separately (Recommended for Development)

**Terminal 1 - Backend:**
```bash
cd backend
npm start
```
Backend will run on `http://localhost:5000`

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```
Frontend will run on `http://localhost:3000`

### Option 2: Using nodemon (Backend Auto-Restart)

```bash
cd backend
npm install -g nodemon
npm run dev
```

---

## Database Setup 🗄️

### Local MongoDB

1. Install MongoDB Community Edition
2. Start MongoDB service:
   ```bash
   # Windows
   net start MongoDB
   
   # Mac (Homebrew)
   brew services start mongodb-community
   
   # Linux
   sudo systemctl start mongod
   ```

### MongoDB Atlas (Cloud)

1. Create account at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Get connection string
4. Update `.env` with connection string

---

## API Endpoints 📡

### Authentication
- `POST /api/auth/signup` - Create new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get current user profile
- `GET /api/auth/users` - Get all users
- `GET /api/auth/users/:id` - Get user by ID

### Posts
- `POST /api/posts` - Create post
- `GET /api/posts` - Get all posts (feed)
- `GET /api/posts/:id` - Get post by ID
- `POST /api/posts/:id/like` - Like/unlike post
- `POST /api/posts/:id/comment` - Comment on post
- `DELETE /api/posts/:id` - Delete post

### Chatrooms
- `POST /api/chatrooms` - Create chatroom
- `GET /api/chatrooms` - Get all accessible chatrooms
- `GET /api/chatrooms/:id` - Get chatroom details
- `POST /api/chatrooms/:id/join` - Join chatroom
- `POST /api/chatrooms/:id/approve` - Approve join request
- `GET /api/chatrooms/:id/messages` - Get chatroom messages

### Direct Messages
- `GET /api/direct-messages/conversations` - Get all conversations
- `GET /api/direct-messages/:userId` - Get conversation with user

### Events
- `POST /api/events` - Create event
- `GET /api/events` - Get all events
- `GET /api/events/:id` - Get event by ID
- `POST /api/events/:id/join` - Join event

### Admin (Requires admin role)
- `DELETE /api/admin/posts/:id` - Delete any post
- `POST /api/admin/users/:id/ban` - Ban user
- `POST /api/admin/users/:id/unban` - Unban user
- `POST /api/admin/users/:id/approve-ngo` - Approve user as NGO

---

## Socket.io Events 🔌

### Client → Server

- `joinRoom` - Join a chatroom
  ```js
  socket.emit('joinRoom', { roomId, userId })
  ```

- `leaveRoom` - Leave a chatroom
  ```js
  socket.emit('leaveRoom', { roomId })
  ```

- `sendMessage` - Send message to chatroom
  ```js
  socket.emit('sendMessage', { roomId, senderId, message, imageURL })
  ```

- `joinDirectChat` - Join direct message room
  ```js
  socket.emit('joinDirectChat', { userId, otherUserId })
  ```

- `sendDirectMessage` - Send direct message
  ```js
  socket.emit('sendDirectMessage', { senderId, receiverId, message, imageURL })
  ```

### Server → Client

- `newMessage` - New chatroom message received
  ```js
  socket.on('newMessage', (message) => { ... })
  ```

- `newDirectMessage` - New direct message received
  ```js
  socket.on('newDirectMessage', (message) => { ... })
  ```

---

## Usage Guide 👥

### 1. Create an Account
- Navigate to signup page
- Fill in name, email, password
- Optionally add profile photo URL, bio, and pincode
- Click "Sign Up"

### 2. Create Posts
- On home page, click "+ Create Post"
- Add caption, optional image URL
- Select category
- Click "Create Post"

### 3. Create Chatrooms
- Navigate to "Chatrooms"
- Click "+ Create Chatroom"
- Enter name, description
- Choose type (public/private/location)
- Click "Create"

### 4. Join Events
- Navigate to "Events"
- Browse available events
- Click "Join Event"
- Access event chatroom automatically

### 5. Direct Messaging
- Navigate to "Messages"
- Select user from list
- Start chatting in realtime

---

## Creating Admin User 🔐

Since admin role cannot be set through signup, you need to manually update a user in MongoDB:

```javascript
// Using MongoDB Compass or mongosh
db.users.updateOne(
  { email: "admin@example.com" },
  { $set: { role: "admin" } }
)
```

Or create admin user via MongoDB shell after signing up normally.

---

## Features Implementation Checklist ✅

- ✅ User Authentication (JWT)
- ✅ User Profiles with pincode
- ✅ Social Media Posts System
- ✅ Like & Comment functionality
- ✅ Post Categories
- ✅ Public Chatrooms
- ✅ Private Chatrooms (with approval)
- ✅ Location-based Chatrooms
- ✅ Realtime Chat (Socket.io)
- ✅ 1-to-1 Direct Messaging
- ✅ Event/Campaign System
- ✅ Auto-create event chatrooms
- ✅ NGO Role System
- ✅ Admin Controls
- ✅ Clean folder structure
- ✅ REST APIs for data
- ✅ Socket.io for realtime chat only

---

## Environment Variables 🔑

### Backend (.env)
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/nature-community
JWT_SECRET=your_secret_key_here
```

---

## Security Notes 🔒

- Passwords are hashed using bcryptjs
- JWT tokens expire in 30 days
- Protected routes verify JWT on every request
- Banned users cannot login
- Admin middleware protects admin-only routes
- Users can only delete their own posts (unless admin)

---

## Future Enhancements 💡

- Image upload with Cloudinary/AWS S3
- Email verification
- Password reset functionality
- User search and filtering
- Post filtering by category
- Real notifications system
- Mobile responsive UI improvements
- Video call integration
- Dark mode

---

## Troubleshooting 🔧

### MongoDB Connection Error
- Ensure MongoDB is running
- Check connection string in `.env`
- Verify network access (for Atlas)

### Port Already in Use
- Backend: Change `PORT` in `.env`
- Frontend: Run `set PORT=3001 && npm start` (Windows) or `PORT=3001 npm start` (Mac/Linux)

### Socket.io Not Connecting
- Ensure backend is running
- Check CORS settings in `server.js`
- Verify frontend is using correct backend URL

### JWT Authentication Failed
- Clear localStorage and login again
- Check if token is expired
- Verify `JWT_SECRET` matches in `.env`

---

## Contributing 🤝

Feel free to fork this project and submit pull requests for improvements!

---

## License 📄

This project is open source and available under the MIT License.

---

## Support 💬

For issues or questions, please create an issue in the repository.

---

**Happy Coding! 🌿🚀**
