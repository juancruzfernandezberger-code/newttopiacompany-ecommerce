import { Link } from 'react-router-dom';
import { FiInstagram, FiTwitter, FiMail, FiPhone, FiMapPin } from 'react-icons/fi';

const Footer = () => {
  return (
    <footer className="bg-black text-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {/* Grid responsive: 1 columna en móvil, 2 en tablet, 4 en desktop */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10 lg:gap-8 mb-8 sm:mb-12">
          
          {/* Brand - Siempre primero en móvil */}
          <div className="text-center sm:text-left">
            <h3 className="text-2xl sm:text-3xl font-bold mb-3 sm:mb-4">
              Newttopia
            </h3>
            <p className="text-gray-400 text-sm sm:text-base leading-relaxed mb-4 sm:mb-6 max-w-xs mx-auto sm:mx-0">
              Estilo minimalista. Calidad excepcional. Diseño atemporal.
            </p>
            {/* Redes sociales centradas en móvil */}
            <div className="flex gap-4 sm:gap-5 justify-center sm:justify-start">
              <a 
                href="https://www.instagram.com/newttopiabrand/" 
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-gray-400 transition-colors transform hover:scale-110 duration-200"
                aria-label="Instagram"
              >
                <FiInstagram className="w-6 h-6 sm:w-5 sm:h-5" />
              </a>
              <a 
                href="https://x.com/newttopiabrand?s=11" 
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-gray-400 transition-colors transform hover:scale-110 duration-200"
                aria-label="Twitter"
              >
                <FiTwitter className="w-6 h-6 sm:w-5 sm:h-5" />
              </a>
            </div>
          </div>

          {/* Shop */}
          <div className="text-center sm:text-left">
            <h4 className="font-semibold text-base sm:text-lg mb-3 sm:mb-4">Tienda</h4>
            <ul className="space-y-2 sm:space-y-3 text-sm sm:text-base text-gray-400">
              <li>
                <Link 
                  to="/shop" 
                  className="hover:text-white transition-colors inline-block py-1"
                >
                  Todos los Productos
                </Link>
              </li>
              <li>
                <Link 
                  to="/shop?category=hombre" 
                  className="hover:text-white transition-colors inline-block py-1"
                >
                  Hombre
                </Link>
              </li>
              <li>
                <Link 
                  to="/shop?category=mujer" 
                  className="hover:text-white transition-colors inline-block py-1"
                >
                  Mujer
                </Link>
              </li>
              <li>
                <Link 
                  to="/size-guide" 
                  className="hover:text-white transition-colors inline-block py-1"
                >
                  Guía de Talles
                </Link>
              </li>
            </ul>
          </div>

          {/* Información (opcional - puedes agregar contenido aquí) */}
          <div className="text-center sm:text-left">
            <h4 className="font-semibold text-base sm:text-lg mb-3 sm:mb-4">Información</h4>
            <ul className="space-y-2 sm:space-y-3 text-sm sm:text-base text-gray-400">
              <li>
                <Link 
                  to="/about" 
                  className="hover:text-white transition-colors inline-block py-1"
                >
                  Sobre Nosotros
                </Link>
              </li>
              <li>
                <Link 
                  to="/shipping" 
                  className="hover:text-white transition-colors inline-block py-1"
                >
                  Envíos
                </Link>
              </li>
              <li>
                <Link 
                  to="/returns" 
                  className="hover:text-white transition-colors inline-block py-1"
                >
                  Devoluciones
                </Link>
              </li>
              <li>
                <Link 
                  to="/privacy" 
                  className="hover:text-white transition-colors inline-block py-1"
                >
                  Privacidad
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="text-center sm:text-left">
            <h4 className="font-semibold text-base sm:text-lg mb-3 sm:mb-4">Contacto</h4>
            <ul className="space-y-3 sm:space-y-4 text-sm sm:text-base text-gray-400">
              <li className="flex items-center gap-2 sm:gap-3 justify-center sm:justify-start">
                <FiMail className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
                <a 
                  href="mailto:info@newttopia.com" 
                  className="hover:text-white transition-colors break-all"
                >
                  info@newttopia.com
                </a>
              </li>
              <li className="flex items-center gap-2 sm:gap-3 justify-center sm:justify-start">
                <FiPhone className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
                <a 
                  href="tel:+543516162693" 
                  className="hover:text-white transition-colors"
                >
                  +54 351 616 2993
                </a>
              </li>
              <li className="flex items-start gap-2 sm:gap-3 justify-center sm:justify-start">
                <FiMapPin className="w-4 h-4 sm:w-5 sm:h-5 mt-0.5 flex-shrink-0" />
                <span className="leading-relaxed">Carlos Paz, Argentina</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Copyright - Responsive padding y tamaño de texto */}
        <div className="border-t border-gray-800 pt-6 sm:pt-8 text-center">
          <p className="text-xs sm:text-sm text-gray-400 px-4">
            &copy; {new Date().getFullYear()} Newttopia. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;