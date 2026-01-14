import { FiHeart, FiTarget, FiAward, FiUsers } from 'react-icons/fi';

const About = () => {
  return (
    <div className="min-h-screen bg-gray-50 pt-20 sm:pt-24 pb-12 sm:pb-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero Section */}
        <div className="max-w-4xl mx-auto text-center mb-12 sm:mb-16">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4 sm:mb-6">
            Sobre Newttopia
          </h1>
          <p className="text-base sm:text-lg lg:text-xl text-gray-600 leading-relaxed">
            Más que una marca de ropa, somos un estilo de vida. Creamos prendas minimalistas 
            con calidad excepcional para personas que valoran el diseño atemporal.
          </p>
        </div>

        {/* Imagen Principal */}
        <div className="max-w-5xl mx-auto mb-12 sm:mb-16">
          <div className="aspect-video bg-gray-200 rounded-2xl overflow-hidden">
            <img 
              src="/about-hero.jpg" 
              alt="Newttopia Brand" 
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.src = 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200';
              }}
            />
          </div>
        </div>

        {/* Nuestra Historia */}
        <div className="max-w-4xl mx-auto mb-12 sm:mb-16">
          <h2 className="text-2xl sm:text-3xl font-bold mb-6 sm:mb-8 text-center">
            Nuestra Historia
          </h2>
          <div className="prose prose-lg max-w-none text-gray-700 space-y-4 sm:space-y-6">
            <p className="text-sm sm:text-base lg:text-lg leading-relaxed">
              Newttopia nació en 2024 en Carlos Paz, Argentina, con una visión clara: crear ropa 
              que trascienda las tendencias pasajeras. Creemos que la verdadera moda está en la 
              simplicidad, la calidad y la durabilidad.
            </p>
            <p className="text-sm sm:text-base lg:text-lg leading-relaxed">
              Cada prenda es cuidadosamente diseñada para ser versátil, cómoda y atemporal. 
              Trabajamos con materiales de primera calidad y prestamos atención a cada detalle, 
              desde el corte hasta las costuras finales.
            </p>
            <p className="text-sm sm:text-base lg:text-lg leading-relaxed">
              Hoy, Newttopia es más que una marca de ropa: es una comunidad de personas que 
              comparten nuestros valores de calidad, simplicidad y autenticidad.
            </p>
          </div>
        </div>

        {/* Valores */}
        <div className="max-w-6xl mx-auto mb-12 sm:mb-16">
          <h2 className="text-2xl sm:text-3xl font-bold mb-8 sm:mb-12 text-center">
            Nuestros Valores
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {[
              {
                icon: FiHeart,
                title: 'Pasión',
                description: 'Amamos lo que hacemos y se nota en cada prenda que creamos.'
              },
              {
                icon: FiTarget,
                title: 'Calidad',
                description: 'Usamos solo los mejores materiales y procesos de fabricación.'
              },
              {
                icon: FiAward,
                title: 'Diseño Atemporal',
                description: 'Creamos piezas que nunca pasan de moda y duran años.'
              },
              {
                icon: FiUsers,
                title: 'Comunidad',
                description: 'Construimos una familia de personas que comparten nuestros valores.'
              }
            ].map((value, index) => (
              <div 
                key={index}
                className="bg-white rounded-2xl p-6 sm:p-8 shadow-lg hover:shadow-xl transition-all text-center"
              >
                <div className="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 bg-black rounded-full mb-4 sm:mb-6">
                  <value.icon className="w-7 h-7 sm:w-8 sm:h-8 text-white" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold mb-2 sm:mb-3">
                  {value.title}
                </h3>
                <p className="text-sm sm:text-base text-gray-600">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="max-w-2xl mx-auto text-center bg-black text-white rounded-2xl p-8 sm:p-12">
          <h2 className="text-2xl sm:text-3xl font-bold mb-3 sm:mb-4">
            Únete a Newttopia
          </h2>
          <p className="text-sm sm:text-base text-gray-300 mb-6 sm:mb-8">
            Descubre nuestra colección y encuentra tu estilo minimalista perfecto
          </p>
          <a
            href="/shop"
            className="inline-block bg-white text-black px-8 sm:px-10 py-3 sm:py-4 rounded-full font-bold hover:bg-gray-100 transition-all text-sm sm:text-base"
          >
            Explorar Colección
          </a>
        </div>
      </div>
    </div>
  );
};

export default About;