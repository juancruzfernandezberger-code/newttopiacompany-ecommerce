import { Link } from 'react-router-dom';
import { FiArrowRight, FiShoppingBag, FiStar, FiTruck, FiAward } from 'react-icons/fi';
import { useEffect, useState } from 'react';
import { collection, getDocs, query, limit } from 'firebase/firestore';
import { db } from '../config/firebase';
import ProductCard from '../components/ProductCard';
import AnimatedSection from '../components/AnimatedSection';
import { useAuthStore } from '../store/useAuthStore';


const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeaturedProducts = async () => {
      try {
        const q = query(collection(db, 'products'), limit(4));
        const querySnapshot = await getDocs(q);
        const products = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setFeaturedProducts(products);
      } catch (error) {
        console.error('Error al cargar productos:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedProducts();
  }, []);
  const { user } = useAuthStore();


  return (
    
    <div className="min-h-screen">
      
      {/* Hero Section COMPLETAMENTE CORREGIDO */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-white via-gray-50 to-gray-100 pt-32 pb-20 px-4">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 opacity-5 pointer-events-none">
          <div className="absolute top-0 left-0 w-64 md:w-96 h-64 md:h-96 bg-black rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-0 right-0 w-64 md:w-96 h-64 md:h-96 bg-gray-800 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }} />
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 md:w-96 h-64 md:h-96 bg-gray-600 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
        </div>

        {/* Decorative Lines */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-0 w-full h-px bg-gradient-to-r from-transparent via-black/10 to-transparent animate-pulse" />
          <div className="absolute top-2/4 left-0 w-full h-px bg-gradient-to-r from-transparent via-black/10 to-transparent animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute top-3/4 left-0 w-full h-px bg-gradient-to-r from-transparent via-black/10 to-transparent animate-pulse" style={{ animationDelay: '2s' }} />
        </div>

        <div className="relative z-10 text-center w-full max-w-6xl mx-auto">
          {/* Brand Name CORREGIDO - Sin superposición */}
          <div className="mb-4 sm:mb-6 md:mb-8">
            <h1 className="font-black tracking-tighter leading-tight">
              <span className="block text-4xl xs:text-5xl sm:text-6xl md:text-7xl lg:text-8xl xl:text-9xl animate-fade-in-up opacity-0 mb-1 sm:mb-2" style={{ animationDelay: '0.1s', animationFillMode: 'forwards' }}>
                Newttopia
              </span>
            </h1>
          </div>

          {/* Subtitle CORREGIDO */}
          <div className="space-y-1 sm:space-y-2 mb-6 sm:mb-8 md:mb-10">
            <p className="text-base xs:text-lg sm:text-xl md:text-2xl lg:text-3xl text-gray-700 font-light animate-fade-in-up opacity-0 px-4" style={{ animationDelay: '0.5s', animationFillMode: 'forwards' }}>
              Estilo minimalista. Calidad excepcional.
            </p>
            <p className="text-sm xs:text-base sm:text-lg md:text-xl lg:text-2xl text-gray-500 animate-fade-in-up opacity-0 px-4" style={{ animationDelay: '0.7s', animationFillMode: 'forwards' }}>
              Diseño atemporal que trasciende tendencias
            </p>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 md:gap-6 justify-center animate-fade-in-up opacity-0 px-4 mb-8 sm:mb-10 md:mb-12" style={{ animationDelay: '0.9s', animationFillMode: 'forwards' }}>
            <Link
              to="/shop"
              className="group relative bg-black text-white px-6 sm:px-8 md:px-10 py-3 sm:py-4 md:py-5 rounded-full font-bold text-sm sm:text-base md:text-lg hover:bg-gray-800 transition-all flex items-center justify-center gap-2 sm:gap-3 overflow-hidden shadow-2xl hover:shadow-3xl transform hover:scale-105 w-full sm:w-auto"
            >
              <span className="relative z-10 flex items-center gap-2 sm:gap-3">
                Explorar Tienda
                <FiArrowRight className="group-hover:translate-x-2 transition-transform w-4 h-4 sm:w-5 sm:h-5" />
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-gray-700 to-black opacity-0 group-hover:opacity-100 transition-opacity" />
            </Link>
            <Link
              to="/shop?category=mujer"
              className="group relative bg-white text-black px-6 sm:px-8 md:px-10 py-3 sm:py-4 md:py-5 rounded-full font-bold text-sm sm:text-base md:text-lg border-2 sm:border-3 border-black hover:bg-black hover:text-white transition-all flex items-center justify-center gap-2 sm:gap-3 shadow-2xl hover:shadow-3xl transform hover:scale-105 w-full sm:w-auto"
            >
              <FiShoppingBag className="group-hover:scale-110 transition-transform w-4 h-4 sm:w-5 sm:h-5" />
              Nueva Colección
            </Link>
          </div>

          {/* Texto "DESCUBRE MÁS" */}
          <div className="mb-6 sm:mb-8 animate-fade-in-up opacity-0" style={{ animationDelay: '1.0s', animationFillMode: 'forwards' }}>
            <p className="text-xs sm:text-sm uppercase tracking-widest text-gray-500 font-medium">
              Descubre Más
            </p>
          </div>

          {/* Stats Counter SIN superposición */}
          <div className="grid grid-cols-3 gap-3 sm:gap-4 md:gap-6 lg:gap-8 max-w-2xl mx-auto animate-fade-in-up opacity-0" style={{ animationDelay: '1.1s', animationFillMode: 'forwards' }}>
            <div className="text-center">
              <p className="text-2xl xs:text-3xl sm:text-3xl md:text-4xl font-bold mb-1">Nuevos</p>
              <p className="text-xs sm:text-sm text-gray-600 uppercase tracking-wide">Productos</p>
            </div>
            <div className="text-center border-x border-gray-300">
              <p className="text-2xl xs:text-3xl sm:text-3xl md:text-4xl font-bold mb-1">10K+</p>
              <p className="text-xs sm:text-sm text-gray-600 uppercase tracking-wide">Clientes</p>
            </div>
            <div className="text-center">
              <p className="text-2xl xs:text-3xl sm:text-3xl md:text-4xl font-bold mb-1">+90%</p>
              <p className="text-xs sm:text-sm text-gray-600 uppercase tracking-wide">Satisfacción</p>
            </div>
          </div>
        </div>

       
      </section>

      {/* Featured Products Section */}
      <section className="py-12 sm:py-16 md:py-20 lg:py-24 bg-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-5 pointer-events-none">
          <div className="absolute top-20 right-20 w-72 h-72 bg-black rounded-full blur-3xl" />
          <div className="absolute bottom-20 left-20 w-72 h-72 bg-gray-800 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <AnimatedSection animation="fade-up" className="text-center mb-10 sm:mb-12 md:mb-16">
            <span className="inline-block text-xs sm:text-sm font-bold uppercase tracking-widest text-gray-500 mb-3 md:mb-4">
              Lo Más Vendido
            </span>
            <h2 className="text-2xl xs:text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black mb-3 sm:mb-4 md:mb-6 gradient-text px-4">
              Productos Destacados
            </h2>
            <p className="text-gray-600 text-sm sm:text-base md:text-lg lg:text-xl max-w-3xl mx-auto leading-relaxed px-4">
              Descubre nuestra selección curada de prendas esenciales. 
              Cada pieza está diseñada para complementar tu estilo único.
            </p>
          </AnimatedSection>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 md:gap-8">
              {[...Array(4)].map((_, index) => (
                <div key={index} className="animate-pulse">
                  <div className="bg-gray-200 aspect-[3/4] rounded-2xl mb-4 skeleton" />
                  <div className="h-4 bg-gray-200 rounded mb-2 skeleton" />
                  <div className="h-4 bg-gray-200 rounded w-2/3 skeleton" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 md:gap-8">
              {featuredProducts.map((product, index) => (
                <AnimatedSection 
                  key={product.id} 
                  animation="scale" 
                  delay={index * 100}
                >
                  <ProductCard product={product} />
                </AnimatedSection>
              ))}
            </div>
          )}

          <AnimatedSection animation="fade-up" delay={400} className="text-center mt-10 sm:mt-12 md:mt-16">
            <Link
              to="/shop"
              className="group inline-flex items-center gap-2 sm:gap-3 text-black font-bold text-sm sm:text-base md:text-lg hover:gap-4 sm:hover:gap-5 transition-all border-b-2 border-black pb-2"
            >
              Ver todos los productos
              <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </AnimatedSection>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-12 sm:py-16 md:py-20 lg:py-24 bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="container mx-auto px-4">
          <AnimatedSection animation="fade-up" className="text-center mb-10 sm:mb-12 md:mb-16">
            <span className="inline-block text-xs sm:text-sm font-bold uppercase tracking-widest text-gray-500 mb-3 md:mb-4">
              Colecciones
            </span>
            <h2 className="text-2xl xs:text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black mb-3 sm:mb-4 md:mb-6 px-4">
              Explora por Categoría
            </h2>
          </AnimatedSection>

          <div className="grid md:grid-cols-2 gap-4 sm:gap-6 md:gap-8">
            {/* Hombre */}
            <AnimatedSection animation="fade-right" delay={200}>
              <Link
                to="/shop?category=hombre"
                className="group relative h-[350px] sm:h-[400px] md:h-[450px] lg:h-[500px] rounded-2xl sm:rounded-3xl overflow-hidden block shadow-2xl hover:shadow-3xl transition-all"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-black via-gray-800 to-gray-900 group-hover:scale-105 transition-transform duration-700" />
                
                <div className="absolute inset-0 opacity-10 pointer-events-none">
                  <div className="absolute top-0 right-0 w-40 sm:w-48 md:w-64 h-40 sm:h-48 md:h-64 border-4 border-white rounded-full transform translate-x-20 -translate-y-20" />
                  <div className="absolute bottom-0 left-0 w-28 sm:w-32 md:w-48 h-28 sm:h-32 md:h-48 border-4 border-white rounded-full transform -translate-x-10 translate-y-10" />
                </div>

                <div className="relative h-full flex flex-col items-center justify-center text-white p-6 sm:p-8 md:p-12">
                  <div className="mb-3 sm:mb-4 md:mb-6 transform group-hover:scale-110 transition-transform">
            
                  </div>
                  <h3 className="text-3xl xs:text-4xl sm:text-5xl md:text-6xl font-black mb-2 sm:mb-3 md:mb-4 group-hover:tracking-wider transition-all">HOMBRE</h3>
                  <p className="text-base sm:text-lg md:text-xl mb-4 sm:mb-6 md:mb-8 text-gray-300">Colección masculina esencial</p>
                  <span className="inline-flex items-center gap-2 sm:gap-3 text-white font-bold group-hover:gap-4 sm:group-hover:gap-5 transition-all border-b-2 border-white pb-2 text-sm sm:text-base">
                    Descubrir
                    <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </Link>
            </AnimatedSection>

            {/* Mujer */}
            <AnimatedSection animation="fade-left" delay={400}>
              <Link
                to="/shop?category=mujer"
                className="group relative h-[350px] sm:h-[400px] md:h-[450px] lg:h-[500px] rounded-2xl sm:rounded-3xl overflow-hidden block shadow-2xl hover:shadow-3xl transition-all"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-gray-700 via-gray-800 to-gray-900 group-hover:scale-105 transition-transform duration-700" />
                
                <div className="absolute inset-0 opacity-10 pointer-events-none">
                  <div className="absolute top-0 left-0 w-40 sm:w-48 md:w-64 h-40 sm:h-48 md:h-64 border-4 border-white rounded-full transform -translate-x-20 -translate-y-20" />
                  <div className="absolute bottom-0 right-0 w-28 sm:w-32 md:w-48 h-28 sm:h-32 md:h-48 border-4 border-white rounded-full transform translate-x-10 translate-y-10" />
                </div>

                <div className="relative h-full flex flex-col items-center justify-center text-white p-6 sm:p-8 md:p-12">
                  <div className="mb-3 sm:mb-4 md:mb-6 transform group-hover:scale-110 transition-transform">
    
                  </div>
                  <h3 className="text-3xl xs:text-4xl sm:text-5xl md:text-6xl font-black mb-2 sm:mb-3 md:mb-4 group-hover:tracking-wider transition-all">MUJER</h3>
                  <p className="text-base sm:text-lg md:text-xl mb-4 sm:mb-6 md:mb-8 text-gray-300">Colección femenina elegante</p>
                  <span className="inline-flex items-center gap-2 sm:gap-3 text-white font-bold group-hover:gap-4 sm:group-hover:gap-5 transition-all border-b-2 border-white pb-2 text-sm sm:text-base">
                    Descubrir
                    <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </Link>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-12 sm:py-16 md:py-20 lg:py-24 bg-white">
        <div className="container mx-auto px-4">
          <AnimatedSection animation="fade-up" className="text-center mb-10 sm:mb-12 md:mb-16">
            <span className="inline-block text-xs sm:text-sm font-bold uppercase tracking-widest text-gray-500 mb-3 md:mb-4">
              Por Qué Elegirnos
            </span>
            <h2 className="text-2xl xs:text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black mb-3 sm:mb-4 md:mb-6 px-4">
              Experiencia Premium
            </h2>
          </AnimatedSection>

          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
            {[
              {
                icon: FiTruck,
                title: 'Envíos Rápidos',
                description: 'Recibí tus productos en tiempo récord o retirálos en tienda sin costo adicional',
                delay: 0
              },
              {
                icon: FiStar,
                title: 'Calidad Premium',
                description: 'Materiales seleccionados y confección de primera calidad que perdura en el tiempo',
                delay: 200
              },
              {
                icon: FiAward,
                title: 'Atención Personalizada',
                description: 'Estamos para ayudarte en cada paso de tu compra con asesoramiento experto',
                delay: 400
              }
            ].map((item, index) => (
              <AnimatedSection key={index} animation="scale" delay={item.delay}>
                <div className="group p-6 sm:p-8 md:p-10 rounded-2xl sm:rounded-3xl hover:bg-gray-50 transition-all hover-lift text-center">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 bg-gradient-to-br from-black to-gray-700 rounded-xl sm:rounded-2xl flex items-center justify-center mx-auto mb-3 sm:mb-4 md:mb-6 group-hover:scale-110 group-hover:rotate-6 transition-all shadow-lg">
                    <item.icon className="w-7 h-7 sm:w-8 sm:h-8 md:w-10 md:h-10 text-white" />
                  </div>
                  <h3 className="text-lg sm:text-xl md:text-2xl font-bold mb-2 sm:mb-3 md:mb-4">{item.title}</h3>
                  <p className="text-gray-600 leading-relaxed text-xs sm:text-sm md:text-base">
                    {item.description}
                  </p>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>
      {/* CTA Registration Banner - NUEVO */}
      {!user && (
        <section className="py-20 bg-gradient-to-r from-black to-gray-800 text-white">
          <div className="container mx-auto px-4 text-center">
            <AnimatedSection animation="fade-up">
              <div className="max-w-3xl mx-auto">
                <h2 className="text-4xl md:text-5xl font-bold mb-6">
                  ¿Todavía no sos miembro?
                </h2>
                <p className="text-xl text-gray-300 mb-8">
                  Registrate gratis 
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link
                    to="/register"
                    className="bg-white text-black px-10 py-5 rounded-full font-bold text-lg hover:bg-gray-100 transition-all shadow-2xl transform hover:scale-105"
                  >
                    Registrarme Gratis
                  </Link>
                  <Link
                    to="/login"
                    className="bg-transparent border-2 border-white text-white px-10 py-5 rounded-full font-bold text-lg hover:bg-white hover:text-black transition-all"
                  >
                    Ya tengo cuenta
                  </Link>
                </div>
              </div>
            </AnimatedSection>
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;