import { FiPackage, FiTruck, FiMapPin, FiClock } from 'react-icons/fi';

const Shipping = () => {
  return (
    <div className="min-h-screen bg-gray-50 pt-20 sm:pt-24 pb-12 sm:pb-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
        {/* Header */}
        <div className="text-center mb-8 sm:mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 bg-black rounded-full mb-4 sm:mb-6">
            <FiTruck className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-3 sm:mb-4">
            Información de Envíos
          </h1>
          <p className="text-base sm:text-lg text-gray-600">
            Todo lo que necesitás saber sobre nuestros envíos
          </p>
        </div>

        {/* Métodos de Envío */}
        <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 mb-6 sm:mb-8">
          <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 flex items-center gap-3">
            <FiPackage className="w-6 h-6 sm:w-7 sm:h-7" />
            Métodos de Envío
          </h2>
          <div className="space-y-6">
            {/* Envío Estándar */}
            <div className="border-l-4 border-black pl-4 sm:pl-6">
              <h3 className="text-lg sm:text-xl font-bold mb-2">Envío Estándar</h3>
              <p className="text-sm sm:text-base text-gray-600 mb-2">
                <strong>Tiempo de entrega:</strong> 3-5 días hábiles
              </p>
              <p className="text-sm sm:text-base text-gray-600 mb-2">
                <strong>Costo:</strong> $2.500 (Gratis en compras mayores a $50.000)
              </p>
              <p className="text-sm sm:text-base text-gray-600">
                Servicio de correo confiable con seguimiento incluido.
              </p>
            </div>

            {/* Envío Express */}
            <div className="border-l-4 border-blue-500 pl-4 sm:pl-6">
              <h3 className="text-lg sm:text-xl font-bold mb-2">Envío Express</h3>
              <p className="text-sm sm:text-base text-gray-600 mb-2">
                <strong>Tiempo de entrega:</strong> 1-2 días hábiles
              </p>
              <p className="text-sm sm:text-base text-gray-600 mb-2">
                <strong>Costo:</strong> $5.000
              </p>
              <p className="text-sm sm:text-base text-gray-600">
                Recibí tu pedido de forma urgente con prioridad máxima.
              </p>
            </div>

            {/* Retiro en Tienda */}
            <div className="border-l-4 border-green-500 pl-4 sm:pl-6">
              <h3 className="text-lg sm:text-xl font-bold mb-2">Retiro en Tienda</h3>
              <p className="text-sm sm:text-base text-gray-600 mb-2">
                <strong>Tiempo de preparación:</strong> 24 horas
              </p>
              <p className="text-sm sm:text-base text-gray-600 mb-2">
                <strong>Costo:</strong> Gratis
              </p>
              <p className="text-sm sm:text-base text-gray-600">
                Retirá tu pedido en nuestro local de Carlos Paz sin costo.
              </p>
            </div>
          </div>
        </div>

        {/* Zonas de Cobertura */}
        <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 mb-6 sm:mb-8">
          <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 flex items-center gap-3">
            <FiMapPin className="w-6 h-6 sm:w-7 sm:h-7" />
            Zonas de Cobertura
          </h2>
          <div className="space-y-4">
            <div>
              <h3 className="font-bold text-base sm:text-lg mb-2">📍 Córdoba Capital y Alrededores</h3>
              <p className="text-sm sm:text-base text-gray-600">
                Envíos a toda la provincia de Córdoba con tiempos de entrega estándar.
              </p>
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg mb-2">🇦🇷 Todo el País</h3>
              <p className="text-sm sm:text-base text-gray-600">
                Realizamos envíos a todas las provincias de Argentina. Los tiempos pueden variar según la ubicación.
              </p>
            </div>
          </div>
        </div>

        {/* Seguimiento */}
        <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 mb-6 sm:mb-8">
          <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 flex items-center gap-3">
            <FiClock className="w-6 h-6 sm:w-7 sm:h-7" />
            Seguimiento de Pedido
          </h2>
          <p className="text-sm sm:text-base text-gray-600 mb-4">
            Una vez que tu pedido sea despachado, recibirás un email con el número de seguimiento 
            para que puedas rastrear tu paquete en tiempo real.
          </p>
          <div className="bg-gray-50 border-2 border-gray-200 rounded-xl p-4">
            <p className="text-sm sm:text-base font-semibold mb-2">💡 Consejo:</p>
            <p className="text-sm sm:text-base text-gray-600">
              Guardá tu número de seguimiento y revisá regularmente el estado de tu envío 
              en la web del correo.
            </p>
          </div>
        </div>

        {/* Preguntas Frecuentes */}
        <div className="bg-black text-white rounded-2xl p-6 sm:p-8">
          <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">
            Preguntas Frecuentes sobre Envíos
          </h2>
          <div className="space-y-4">
            <div>
              <h3 className="font-bold text-base sm:text-lg mb-2">¿Cuándo se procesa mi pedido?</h3>
              <p className="text-sm sm:text-base text-gray-300">
                Los pedidos se procesan dentro de las 24 horas hábiles posteriores a la confirmación del pago.
              </p>
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg mb-2">¿Puedo cambiar la dirección de envío?</h3>
              <p className="text-sm sm:text-base text-gray-300">
                Podés modificar la dirección antes de que el pedido sea despachado. Contactanos lo antes posible.
              </p>
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg mb-2">¿Qué hago si mi paquete no llega?</h3>
              <p className="text-sm sm:text-base text-gray-300">
                Si tu pedido no llega en el tiempo estimado, contactanos a info@newttopia.com y lo resolveremos.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Shipping;