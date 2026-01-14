import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiSearch, FiX } from 'react-icons/fi';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';

const SearchBar = ({ isMobile = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const searchRef = useRef(null);
  const navigate = useNavigate();

  // Cargar productos
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const productsSnapshot = await getDocs(collection(db, 'products'));
        const productsData = productsSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setProducts(productsData.filter(p => p.stock > 0));
      } catch (error) {
        console.error('Error al cargar productos:', error);
      }
    };

    fetchProducts();
  }, []);

  // Filtrar productos mientras escribe
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredProducts([]);
      return;
    }

    setLoading(true);
    const query = searchQuery.toLowerCase();

    const filtered = products.filter(product => 
      product.name.toLowerCase().includes(query) ||
      product.category?.toLowerCase().includes(query) ||
      product.description?.toLowerCase().includes(query)
    );

    setFilteredProducts(filtered.slice(0, 5)); // Mostrar máximo 5 resultados
    setLoading(false);
  }, [searchQuery, products]);

  // Cerrar al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery)}`);
      setIsOpen(false);
      setSearchQuery('');
    }
  };

  return (
    <div ref={searchRef} className={`relative ${isMobile ? 'w-full' : ''}`}>
      {/* Search Button / Input */}
      {!isOpen ? (
        <button
          onClick={() => setIsOpen(true)}
          className={`flex items-center gap-2 text-black hover:text-gray-600 transition-colors ${
            isMobile ? 'w-full justify-center py-2 border-t border-gray-200' : ''
          }`}
        >
          <FiSearch className="w-5 h-5" />
          {isMobile && <span className="font-medium">Buscar productos</span>}
        </button>
      ) : (
        <div className={`${isMobile ? 'w-full' : 'absolute right-0 top-0'}`}>
          <form onSubmit={handleSearch} className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar productos..."
              className={`${
                isMobile ? 'w-full' : 'w-64 md:w-80'
              } px-4 py-2 pl-10 pr-10 border-2 border-black rounded-full focus:outline-none focus:ring-2 focus:ring-black transition-all`}
              autoFocus
            />
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                setSearchQuery('');
              }}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-black"
            >
              <FiX className="w-5 h-5" />
            </button>
          </form>

          {/* Resultados de búsqueda */}
          {searchQuery && (
            <div className={`${
              isMobile ? 'relative' : 'absolute'
            } right-0 mt-2 w-full md:w-96 bg-white rounded-2xl shadow-2xl border-2 border-gray-100 overflow-hidden z-50 max-h-96 overflow-y-auto`}>
              {loading ? (
                <div className="p-4 text-center text-gray-500">
                  Buscando...
                </div>
              ) : filteredProducts.length > 0 ? (
                <>
                  <div className="p-3 bg-gray-50 border-b">
                    <p className="text-sm font-semibold text-gray-700">
                      {filteredProducts.length} {filteredProducts.length === 1 ? 'resultado' : 'resultados'}
                    </p>
                  </div>
                  {filteredProducts.map(product => (
                    <Link
                      key={product.id}
                      to={`/product/${product.id}`}
                      onClick={() => {
                        setIsOpen(false);
                        setSearchQuery('');
                      }}
                      className="flex items-center gap-3 p-3 hover:bg-gray-50 transition-colors border-b last:border-b-0"
                    >
                      <img
                        src={product.image || 'https://via.placeholder.com/60'}
                        alt={product.name}
                        className="w-16 h-16 object-cover rounded-lg"
                      />
                      <div className="flex-1">
                        <h4 className="font-semibold text-sm line-clamp-1">{product.name}</h4>
                        <p className="text-xs text-gray-500 capitalize">{product.category}</p>
                        <p className="text-sm font-bold mt-1">${product.price.toLocaleString('es-AR')}</p>
                      </div>
                    </Link>
                  ))}
                  <button
                    onClick={handleSearch}
                    className="w-full p-3 bg-black text-white font-semibold hover:bg-gray-800 transition-colors"
                  >
                    Ver todos los resultados
                  </button>
                </>
              ) : (
                <div className="p-8 text-center">
                  <p className="text-gray-500 mb-2">No se encontraron productos</p>
                  <p className="text-sm text-gray-400">Intenta con otro término</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;