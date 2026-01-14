import { FiRefreshCw, FiCheckCircle, FiXCircle, FiAlertCircle } from 'react-icons/fi';

const Returns = () => {
  return (
    <div className="min-h-screen bg-gray-50 pt-20 sm:pt-24 pb-12 sm:pb-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
        {/* Header */}
        <div className="text-center mb-8 sm:mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 bg-black rounded-full mb-4 sm:mb-6">
            <FiRefreshCw className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-3 sm:mb-4">
            Devoluciones y Cambios
          </h1>
          <p className="text-base sm:text-lg text-gray-600">
            Tu satisfacción es nuestra prioridad
          </p>
        </div>

        {/* Política de Devolución */}
        <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 mb-6 sm:mb-8">
          <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">
            Nuestra Política de Devolución
          </h2>
          <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6 leading-relaxed">
            En Newttopia queremos que estés 100% satisfecho con tu compra. Si no estás conforme 
            con tu pedido, tenés <strong>30 días</strong> desde la fecha de recepción para solicitar 
            una devolución o cambio.
          </p>
          
          <div className="bg-green-50 border-2 border-green-200 rounded-xl p-4 sm:p-6">
            <h3 className="font-bold text-base sm:text-lg mb-3 flex items-center gap-2">
              <FiCheckCircle className="text-green-600 w-5 h-5 sm:w-6 sm:h-6" />
              Productos Elegibles para Devolución
            </h3>
            <ul className="space-y-2 text-sm sm:text-base text-gray-700">
              <li className="flex items-start gap-2">
                <span className="text-green-600 font-bold mt-1">✓</span>
                <span>Productos sin usar, con etiquetas originales</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600 font-bold mt-1">✓</span>
                <span>En su empaque original</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600 font-bold mt-1">✓</span>
                <span>En perfectas condiciones</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600 font-bold mt-1">✓</span>
                <span>Dentro de los 30 días de recepción</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Productos NO Elegibles */}
        <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 mb-6 sm:mb-8">
          <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4 sm:p-6">
            <h3 className="font-bold text-base sm:text-lg mb-3 flex items-center gap-2">
              <FiXCircle className="text-red-600 w-5 h-5 sm:w-6 sm:h-6" />
              Productos NO Elegibles
            </h3>
            <ul className="space-y-2 text-sm sm:text-base text-gray-700">
              <li className="flex items-start gap-2">
                <span className="text-red-600 font-bold mt-1">✗</span>
                <span>Productos en oferta o liquidación (salvo defectos)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-600 font-bold mt-1">✗</span>
                <span>Prendas usadas o lavadas</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-600 font-bold mt-1">✗</span>
                <span>Productos sin etiquetas o empaque</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-600 font-bold mt-1">✗</span>
                <span>Productos personalizados</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Cómo Devolver */}
        <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 mb-6 sm:mb-8">
          <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">
            Cómo Realizar una Devolución
          </h2>
          <div className="space-y-4 sm:space-y-6">
            {[
              {
                step: '1',
                title: 'Contactanos',
                description: 'Envianos un email a info@newttopia.com con tu número de pedido y motivo de devolución.'
              },
              {
                step: '2',
                title: 'Confirmación',
                description: 'Recibirás un email con las instrucciones y dirección de envío para la devolución.'
              },
              {
                step: '3',
                title: 'Enviá el Producto',
                description: 'Empaquetá bien el producto con todas sus etiquetas y envialo a la dirección indicada.'
              },
              {
                step: '4',
                title: 'Reembolso',
                description: 'Una vez recibido y verificado, procesaremos tu reembolso en 5-7 días hábiles.'
              }
            ].map((item, index) => (
              <div key={index} className="flex gap-4">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-black text-white rounded-full flex items-center justify-center font-bold text-lg sm:text-xl">
                    {item.step}
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-base sm:text-lg mb-1 sm:mb-2">{item.title}</h3>
                  <p className="text-sm sm:text-base text-gray-600">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Costos de Devolución */}
        <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 mb-6 sm:mb-8">
          <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">
            Costos de Devolución
          </h2>
          <div className="space-y-3 sm:space-y-4">
            <div className="flex items-start gap-3">
              <FiAlertCircle className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 flex-shrink-0 mt-1" />
              <div>
                <p className="font-semibold text-sm sm:text-base mb-1">Devolución por Defecto del Producto</p>
                <p className="text-sm sm:text-base text-gray-600">
                  Nosotros cubrimos el costo del envío de devolución.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <FiAlertCircle className="w-5 h-5 sm:w-6 sm:h-6 text-orange-600 flex-shrink-0 mt-1" />
              <div>
                <p className="font-semibold text-sm sm:text-base mb-1">Cambio de Opinión</p>
                <p className="text-sm sm:text-base text-gray-600">
                  El costo del envío de devolución corre por cuenta del cliente.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Cambios */}
        <div className="bg-black text-white rounded-2xl p-6 sm:p-8">
          <h2 className="text-xl sm:text-2xl font-bold mb-4">¿Querés Cambiar un Producto?</h2>
          <p className="text-sm sm:text-base text-gray-300 mb-4 sm:mb-6">
            Si querés cambiar un producto por otro talle o modelo, seguí el mismo proceso de 
            devolución y realizá una nueva compra del producto deseado. Esto asegura mayor rapidez 
            en el procesamiento.
          </p>
          <a
            href="mailto:info@newttopia.com"
            className="inline-block bg-white text-black px-6 sm:px-8 py-3 rounded-full font-bold hover:bg-gray-100 transition-all text-sm sm:text-base"
          >
            Contactar Soporte
          </a>
        </div>
      </div>
    </div>
  );
};

export default Returns;