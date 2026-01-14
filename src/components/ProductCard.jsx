import { Link } from 'react-router-dom';
import { FiShoppingCart, FiEye } from 'react-icons/fi';
import { useState } from 'react';


const ProductCard = ({ product }) => {
  const [isHovered, setIsHovered] = useState(false);

  // Determinar estado de stock
  const stockStatus = product.stock === 0 ? 'agotado' : 
                     product.stock <= 5 ? 'bajo' : 'disponible';

  return (
    <div
      className="group relative bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Image Container */}
      <div className="relative aspect-[3/4] overflow-hidden bg-gray-100">
      
        <img
          src={product.image || 'https://via.placeholder.com/400x500?text=Sin+Imagen'}
          alt={product.name}
          className={`w-full h-full object-cover transition-transform duration-700 ${
            isHovered ? 'scale-110' : 'scale-100'
          } ${stockStatus === 'agotado' ? 'opacity-50 grayscale' : ''}`}
        />
        
        {/* Overlay con botones */}
        {stockStatus !== 'agotado' && (
          <div
            className={`absolute inset-0 bg-black/40 flex items-center justify-center space-x-4 transition-opacity duration-300 ${
              isHovered ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <Link
              to={`/product/${product.id}`}
              className="bg-white text-black p-3 rounded-full hover:bg-gray-100 transition-all transform hover:scale-110"
            >
              <FiEye className="w-5 h-5" />
            </Link>
            <Link
              to={`/product/${product.id}`}
              className="bg-black text-white p-3 rounded-full hover:bg-gray-800 transition-all transform hover:scale-110"
            >
              <FiShoppingCart className="w-5 h-5" />
            </Link>
          </div>
        )}

        {/* Badge de Stock */}
        {stockStatus === 'agotado' && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60">
            <div className="bg-red-500 text-white px-6 py-3 rounded-full font-bold text-lg shadow-lg">
              SIN STOCK
            </div>
          </div>
        )}

        {stockStatus === 'bajo' && product.stock > 0 && (
          <div className="absolute top-4 right-4 bg-orange-500 text-white px-3 py-1 text-xs font-bold uppercase tracking-wide rounded-full animate-pulse shadow-lg">
            ¡Últimas {product.stock}!
          </div>
        )}

        {/* Badge de Nuevo */}
        {product.isNew && stockStatus !== 'agotado' && (
          <div className="absolute top-4 left-4 bg-white text-black px-3 py-1 text-xs font-bold uppercase tracking-wide shadow-lg">
            Nuevo
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="p-4">
        <p className="text-xs text-gray-500 uppercase tracking-widest mb-1">
          {product.category || 'Sin categoría'}
        </p>
        <h3 className="font-semibold text-lg mb-2 truncate group-hover:text-gray-600 transition-colors">
          {product.name}
        </h3>
        <div className="flex items-center justify-between">
          <p className="text-xl font-bold text-black">
            ${product.price?.toLocaleString('es-AR')}
          </p>
          {stockStatus === 'disponible' && (
            <p className="text-xs text-green-600 font-medium">
              ✓ Disponible
            </p>
          )}
        </div>
      </div>

      {/* Animated Border */}
      <div
        className={`absolute inset-0 border-2 ${
          stockStatus === 'agotado' ? 'border-red-500' : 'border-black'
        } pointer-events-none transition-opacity duration-300 ${
          isHovered ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
};

export default ProductCard;