import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import PrivateRoute from './components/PrivateRoute';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Home from './pages/Home';
import Profile from './pages/Profile';
import UserProfile from './pages/UserProfile';
import ChatroomList from './pages/ChatroomList';
import ChatroomPage from './pages/ChatroomPage';
import DirectMessagePage from './pages/DirectMessagePage';
import EventList from './pages/EventList';
import Marketplace from './pages/Marketplace';
import ProductDetails from './pages/ProductDetails';
import CreateProduct from './pages/CreateProduct';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import MyOrders from './pages/MyOrders';
import SearchPage from './pages/SearchPage';
import './App.css';

function App() {
  return (
    <Router>
      <AuthProvider>
        <SocketProvider>
          <div className="App">
            <Navbar />
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/" element={<PrivateRoute><Home /></PrivateRoute>} />
              <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
              <Route path="/user/:userId" element={<PrivateRoute><UserProfile /></PrivateRoute>} />
              <Route path="/search" element={<PrivateRoute><SearchPage /></PrivateRoute>} />
              <Route path="/chatrooms" element={<PrivateRoute><ChatroomList /></PrivateRoute>} />
              <Route path="/chatroom/:id" element={<PrivateRoute><ChatroomPage /></PrivateRoute>} />
              <Route path="/messages" element={<PrivateRoute><DirectMessagePage /></PrivateRoute>} />
              <Route path="/events" element={<PrivateRoute><EventList /></PrivateRoute>} />
              <Route path="/marketplace" element={<PrivateRoute><Marketplace /></PrivateRoute>} />
              <Route path="/product/:id" element={<PrivateRoute><ProductDetails /></PrivateRoute>} />
              <Route path="/create-product" element={<PrivateRoute><CreateProduct /></PrivateRoute>} />
              <Route path="/cart" element={<PrivateRoute><Cart /></PrivateRoute>} />
              <Route path="/checkout" element={<PrivateRoute><Checkout /></PrivateRoute>} />
              <Route path="/my-orders" element={<PrivateRoute><MyOrders /></PrivateRoute>} />
            </Routes>
          </div>
        </SocketProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
