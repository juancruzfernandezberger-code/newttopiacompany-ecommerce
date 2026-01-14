import { Link, useLocation } from 'react-router-dom';
import { FiChevronRight, FiHome } from 'react-icons/fi';

const Breadcrumbs = ({ customItems = null }) => {
  const location = useLocation();

  // Si hay items personalizados, usarlos
  if (customItems) {
    return (
      <nav className="flex items-center space-x-2 text-sm mb-6 animate-fade-in-up">
        <Link to="/" className="flex items-center text-gray-500 hover:text-black transition-colors">
          <FiHome className="w-4 h-4" />
        </Link>
        {customItems.map((item, index) => (
          <div key={index} className="flex items-center space-x-2">
            <FiChevronRight className="w-4 h-4 text-gray-400" />
            {item.link ? (
              <Link to={item.link} className="text-gray-500 hover:text-black transition-colors">
                {item.label}
              </Link>
            ) : (
              <span className="text-black font-medium">{item.label}</span>
            )}
          </div>
        ))}
      </nav>
    );
  }

  // Generar breadcrumbs automáticamente desde la URL
  const pathnames = location.pathname.split('/').filter(x => x);

  const breadcrumbNameMap = {
    'shop': 'Tienda',
    'product': 'Producto',
    'cart': 'Carrito',
    'checkout': 'Finalizar Compra',
    'order-confirmation': 'Confirmación',
    'size-guide': 'Guía de Talles',
    'wishlist': 'Favoritos',
    'admin': 'Administración',
    'login': 'Iniciar Sesión'
  };

  return (
    <nav className="flex items-center space-x-2 text-sm mb-6 animate-fade-in-up">
      <Link to="/" className="flex items-center text-gray-500 hover:text-black transition-colors">
        <FiHome className="w-4 h-4" />
      </Link>
      {pathnames.map((name, index) => {
        const routeTo = `/${pathnames.slice(0, index + 1).join('/')}`;
        const isLast = index === pathnames.length - 1;
        const displayName = breadcrumbNameMap[name] || name;

        return (
          <div key={name} className="flex items-center space-x-2">
            <FiChevronRight className="w-4 h-4 text-gray-400" />
            {isLast ? (
              <span className="text-black font-medium capitalize">{displayName}</span>
            ) : (
              <Link to={routeTo} className="text-gray-500 hover:text-black transition-colors capitalize">
                {displayName}
              </Link>
            )}
          </div>
        );
      })}
    </nav>
  );
};

export default Breadcrumbs;