import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import React from 'react';
import { useAuth } from './hooks/useAuth';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderConfirmation from './pages/OrderConfirmation';
import SizeGuide from './pages/SizeGuide';
import Login from './pages/Login';
import Admin from './pages/Admin';
import { ToastContainer } from './components/Toast';
import PageScrollRestorer from './components/PageScrollRestorer';
import Register from './pages/Register';
import Welcome from './pages/Welcome';
import About from './pages/About';
import Shipping from './pages/Shipping';
import Returns from './pages/Returns';
import Privacy from './pages/Privacy';

// Componente para hacer scroll al top en cada cambio de ruta
const ScrollToTopOnMount = () => {
  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return null;
};

function App() {
  // Inicializar autenticación
  useAuth();

  return (
    <Router>
      <div className="min-h-screen bg-white flex flex-col">
        <Navbar />
        <ScrollToTop />
        <PageScrollRestorer/>
        <ToastContainer />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<><ScrollToTopOnMount /><Home /></>} />
            <Route path="/shop" element={<><ScrollToTopOnMount /><Shop /></>} />
            <Route path="/product/:id" element={<><ScrollToTopOnMount /><ProductDetail /></>} />
            <Route path="/cart" element={<><ScrollToTopOnMount /><Cart /></>} />
            <Route path="/checkout" element={<><ScrollToTopOnMount /><Checkout /></>} />
            <Route path="/order-confirmation/:orderId" element={<><ScrollToTopOnMount /><OrderConfirmation /></>} />
            <Route path="/size-guide" element={<><ScrollToTopOnMount /><SizeGuide /></>} />
            <Route path="/login" element={<><ScrollToTopOnMount /><Login /></>} />
            <Route path="/admin" element={<><ScrollToTopOnMount /><Admin /></>} />
            <Route path="/register" element={<><ScrollToTopOnMount /><Register /></>} />
            <Route path="/welcome" element={<><ScrollToTopOnMount /><Welcome /></>} />
            <Route path="/about" element={<About />} />
            <Route path="/shipping" element={<Shipping />} />
            <Route path="/returns" element={<Returns />} />
            <Route path="/privacy" element={<Privacy />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;