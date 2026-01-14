import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FiShoppingCart, FiMenu, FiX, FiUser, FiLogOut } from 'react-icons/fi';
import { useCartStore } from '../store/useCartStore';
import { useAuthStore } from '../store/useAuthStore';
import { auth } from '../config/firebase';
import { signOut } from 'firebase/auth';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  
  const getTotalItems = useCartStore(state => state.getTotalItems);
  const { user, isAdmin } = useAuthStore();
  
  const cartItemsCount = getTotalItems();

  // Detectar scroll para cambiar estilo del navbar
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Cerrar menú móvil al cambiar de ruta
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  };

  const navLinks = [
    { name: 'Inicio', path: '/' },
    { name: 'Tienda', path: '/shop' },
    { name: 'Guía de Talles', path: '/size-guide' },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-white shadow-lg py-3'
          : 'bg-white/95 backdrop-blur-sm py-5'
      }`}
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link
            to="/"
            className="text-2xl md:text-3xl font-bold tracking-tight text-black hover:scale-105 transition-transform"
          >
            Newttopia
            
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`text-sm font-medium tracking-wide transition-all hover:text-gray-600 relative group ${
                  location.pathname === link.path
                    ? 'text-black'
                    : 'text-gray-700'
                }`}
              >
                {link.name}
                <span
                  className={`absolute -bottom-1 left-0 h-0.5 bg-black transition-all ${
                    location.pathname === link.path ? 'w-full' : 'w-0 group-hover:w-full'
                  }`}
                />
              </Link>
            ))}
          </div>

          {/* Right Side Icons */}
          <div className="flex items-center space-x-4">
            {/* Admin Panel Link */}
            {isAdmin && (
              <Link
                to="/admin"
                className="hidden md:flex items-center space-x-2 text-sm font-medium text-black hover:text-gray-600 transition-colors"
              >
                <FiUser className="w-5 h-5" />
                <span>Admin</span>
              </Link>
            )}

            {/* User Actions - ACTUALIZADO */}
            {user ? (
              <div className="hidden md:flex items-center gap-4">
                <span className="text-sm text-gray-600">
                  Hola, {user.displayName || 'Usuario'}
                </span>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 text-sm font-medium text-black hover:text-gray-600 transition-colors"
                >
                  <FiLogOut className="w-5 h-5" />
                  <span>Salir</span>
                </button>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-4">
                <Link
                  to="/login"
                  className="flex items-center gap-2 text-sm font-medium text-black hover:text-gray-600 transition-colors"
                >
                  <FiUser className="w-5 h-5" />
                  <span>Ingresar</span>
                </Link>
                <Link
                  to="/register"
                  className="bg-black text-white px-4 py-2 rounded-full text-sm font-semibold hover:bg-gray-800 transition-all"
                >
                  Registrarse
                </Link>
              </div>
            )}

            {/* Cart Icon */}
            <Link
              to="/cart"
              className="relative group"
            >
              <FiShoppingCart className="w-6 h-6 text-black group-hover:scale-110 transition-transform" />
              {cartItemsCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-black text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center animate-pulse">
                  {cartItemsCount}
                </span>
              )}
            </Link>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden text-black hover:text-gray-600 transition-colors"
            >
              {isMenuOpen ? (
                <FiX className="w-6 h-6" />
              ) : (
                <FiMenu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu - ACTUALIZADO */}
        <div
          className={`md:hidden overflow-hidden transition-all duration-300 ${
            isMenuOpen ? 'max-h-96 mt-4' : 'max-h-0'
          }`}
        >
          <div className="flex flex-col space-y-4 py-4 border-t border-gray-200">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`text-sm font-medium tracking-wide transition-colors ${
                  location.pathname === link.path
                    ? 'text-black'
                    : 'text-gray-700'
                }`}
              >
                {link.name}
              </Link>
            ))}
            
            {isAdmin && (
              <Link
                to="/admin"
                className="flex items-center gap-2 text-sm font-medium text-black"
              >
                <FiUser className="w-5 h-5" />
                <span>Panel Admin</span>
              </Link>
            )}

            {user ? (
              <>
                <div className="px-4 py-3 bg-gray-50 rounded-lg">
                  <p className="font-semibold">Hola, {user.displayName || 'Usuario'}</p>
                  <p className="text-sm text-gray-600">{user.email}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 text-sm font-medium text-black"
                >
                  <FiLogOut className="w-5 h-5" />
                  <span>Cerrar Sesión</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="flex items-center gap-2 text-sm font-medium text-black"
                >
                  <FiUser className="w-5 h-5" />
                  <span>Iniciar Sesión</span>
                </Link>
                <Link
                  to="/register"
                  className="bg-black text-white px-4 py-3 rounded-lg text-sm font-semibold text-center hover:bg-gray-800 transition-all"
                >
                  Registrarse Gratis
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;