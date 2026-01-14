import { useState, useEffect } from 'react';
import { FiArrowUp } from 'react-icons/fi';

const ScrollToTop = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const toggleVisibility = () => {
      // Mostrar botón después de 300px
      setIsVisible(window.pageYOffset > 300);
      
      // Calcular progreso del scroll
      const winScroll = document.documentElement.scrollTop;
      const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const scrolled = (winScroll / height) * 100;
      setScrollProgress(scrolled);
    };

    window.addEventListener('scroll', toggleVisibility);
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  return (
    <>
      {/* Barra de progreso en el top */}
      <div className="fixed top-0 left-0 right-0 h-1 bg-gray-200 z-50">
        <div
          className="h-full bg-gradient-to-r from-black via-gray-700 to-black transition-all duration-300"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Botón Scroll to Top */}
      {isVisible && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-8 right-8 z-40 group"
          aria-label="Volver arriba"
        >
          <div className="relative">
            {/* Círculo de progreso */}
            <svg className="w-14 h-14 transform -rotate-90">
              <circle
                className="text-gray-200"
                strokeWidth="3"
                stroke="currentColor"
                fill="transparent"
                r="24"
                cx="28"
                cy="28"
              />
              <circle
                className="text-black transition-all duration-300"
                strokeWidth="3"
                strokeDasharray={2 * Math.PI * 24}
                strokeDashoffset={2 * Math.PI * 24 * (1 - scrollProgress / 100)}
                strokeLinecap="round"
                stroke="currentColor"
                fill="transparent"
                r="24"
                cx="28"
                cy="28"
              />
            </svg>
            
            {/* Botón central */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center shadow-lg group-hover:bg-gray-800 group-hover:scale-110 transition-all duration-300">
                <FiArrowUp className="w-6 h-6 text-white group-hover:animate-bounce" />
              </div>
            </div>
          </div>
        </button>
      )}
    </>
  );
};

export default ScrollToTop;