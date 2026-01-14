import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Componente que se desplaza al inicio (top) de la ventana del navegador 
 * cada vez que la ruta (pathname) cambia, asegurando que cada "página" 
 * se cargue desde el principio.
 */
const PageScrollRestorer = ({ children }) => {
  const location = useLocation();

  // useLayoutEffect es preferido sobre useEffect aquí, ya que se ejecuta 
  // antes de que el navegador pinte el nuevo contenido, asegurando que el 
  // usuario vea el top de la página inmediatamente.
  useLayoutEffect(() => {
    // 💡 Ejecuta el desplazamiento a las coordenadas (0, 0)
    window.scrollTo({
      top: 0,
      left: 0,
      // 'instant' para evitar cualquier animación de scroll
      behavior: 'instant', 
    });
  }, [location.pathname]); // Dependencia: Se activa cada vez que la URL (sin parámetros) cambia

  // Este componente solo envuelve y no renderiza nada visible.
  return children; 
};

export default PageScrollRestorer;