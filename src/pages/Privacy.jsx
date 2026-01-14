import { FiShield, FiLock, FiEye, FiUserCheck } from 'react-icons/fi';

const Privacy = () => {
  return (
    <div className="min-h-screen bg-gray-50 pt-20 sm:pt-24 pb-12 sm:pb-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8 sm:mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 bg-black rounded-full mb-4 sm:mb-6">
            <FiShield className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-3 sm:mb-4">
            Política de Privacidad
          </h1>
          <p className="text-sm sm:text-base text-gray-600">
            Última actualización: Noviembre 2024
          </p>
        </div>

        {/* Introducción */}
        <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 mb-6 sm:mb-8">
          <p className="text-sm sm:text-base text-gray-700 leading-relaxed">
            En Newttopia, tu privacidad es fundamental. Esta política describe cómo recopilamos, 
            usamos y protegemos tu información personal cuando visitás nuestro sitio web o 
            realizás una compra.
          </p>
        </div>

        {/* Información que Recopilamos */}
        <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 mb-6 sm:mb-8">
          <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 flex items-center gap-3">
            <FiEye className="w-6 h-6 sm:w-7 sm:h-7" />
            Información que Recopilamos
          </h2>
          <div className="space-y-4">
            <div>
              <h3 className="font-bold text-base sm:text-lg mb-2">Información Personal</h3>
              <ul className="list-disc list-inside space-y-1 text-sm sm:text-base text-gray-600 ml-2">
                <li>Nombre completo</li>
                <li>Dirección de email</li>
                <li>Número de teléfono</li>
                <li>Dirección de envío y facturación</li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg mb-2">Información de Compra</h3>
              <ul className="list-disc list-inside space-y-1 text-sm sm:text-base text-gray-600 ml-2">
                <li>Historial de pedidos</li>
                <li>Productos comprados</li>
                <li>Preferencias de compra</li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg mb-2">Información Técnica</h3>
              <ul className="list-disc list-inside space-y-1 text-sm sm:text-base text-gray-600 ml-2">
                <li>Dirección IP</li>
                <li>Tipo de navegador</li>
                <li>Páginas visitadas</li>
                <li>Cookies y datos similares</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Cómo Usamos tu Información */}
        <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 mb-6 sm:mb-8">
          <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 flex items-center gap-3">
            <FiUserCheck className="w-6 h-6 sm:w-7 sm:h-7" />
            Cómo Usamos tu Información
          </h2>
          <ul className="space-y-3 text-sm sm:text-base text-gray-700">
            <li className="flex items-start gap-3">
              <span className="text-black font-bold mt-1">•</span>
              <span>Responder a tus consultas y brindar soporte al cliente</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-black font-bold mt-1">•</span>
              <span>Mejorar nuestros productos y servicios</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-black font-bold mt-1">•</span>
              <span>Enviarte ofertas y promociones (solo si aceptaste recibir emails)</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-black font-bold mt-1">•</span>
              <span>Prevenir fraudes y garantizar la seguridad del sitio</span>
            </li>
          </ul>
        </div>

        {/* Protección de Datos */}
        <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 mb-6 sm:mb-8">
          <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 flex items-center gap-3">
            <FiLock className="w-6 h-6 sm:w-7 sm:h-7" />
            Protección de tus Datos
          </h2>
          <p className="text-sm sm:text-base text-gray-700 mb-4 leading-relaxed">
            Implementamos medidas de seguridad técnicas y organizativas para proteger tu información:
          </p>
          <div className="space-y-3">
            <div className="bg-gray-50 border-l-4 border-black p-4 rounded-r-lg">
              <p className="text-sm sm:text-base font-semibold mb-1">🔒 Encriptación SSL</p>
              <p className="text-xs sm:text-sm text-gray-600">
                Todas las comunicaciones están encriptadas de forma segura.
              </p>
            </div>
            <div className="bg-gray-50 border-l-4 border-black p-4 rounded-r-lg">
              <p className="text-sm sm:text-base font-semibold mb-1">🛡️ Servidores Seguros</p>
              <p className="text-xs sm:text-sm text-gray-600">
                Tu información se almacena en servidores protegidos con acceso restringido.
              </p>
            </div>
            <div className="bg-gray-50 border-l-4 border-black p-4 rounded-r-lg">
              <p className="text-sm sm:text-base font-semibold mb-1">👁️ Acceso Limitado</p>
              <p className="text-xs sm:text-sm text-gray-600">
                Solo personal autorizado tiene acceso a tu información personal.
              </p>
            </div>
          </div>
        </div>

        {/* Cookies */}
        <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 mb-6 sm:mb-8">
          <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">Uso de Cookies</h2>
          <p className="text-sm sm:text-base text-gray-700 mb-4 leading-relaxed">
            Usamos cookies para mejorar tu experiencia de navegación. Las cookies nos permiten:
          </p>
          <ul className="space-y-2 text-sm sm:text-base text-gray-700">
            <li className="flex items-start gap-2">
              <span className="text-black">✓</span>
              <span>Recordar tus preferencias</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-black">✓</span>
              <span>Mantener tu carrito de compras</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-black">✓</span>
              <span>Analizar el tráfico del sitio</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-black">✓</span>
              <span>Personalizar contenido</span>
            </li>
          </ul>
          <p className="text-xs sm:text-sm text-gray-600 mt-4">
            Podés configurar tu navegador para rechazar cookies, pero esto puede afectar algunas funciones del sitio.
          </p>
        </div>

        {/* Compartir Información */}
        <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 mb-6 sm:mb-8">
          <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">
            Compartir tu Información
          </h2>
          <p className="text-sm sm:text-base text-gray-700 mb-4 leading-relaxed">
            <strong>NO vendemos ni compartimos</strong> tu información personal con terceros para fines de marketing. 
            Solo compartimos datos cuando es necesario para:
          </p>
          <ul className="space-y-2 text-sm sm:text-base text-gray-700">
            <li className="flex items-start gap-2">
              <span className="text-black">•</span>
              <span>Procesar pagos (con procesadores de pago seguros)</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-black">•</span>
              <span>Realizar envíos (con empresas de mensajería)</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-black">•</span>
              <span>Cumplir con obligaciones legales</span>
            </li>
          </ul>
        </div>

        {/* Tus Derechos */}
        <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 mb-6 sm:mb-8">
          <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">Tus Derechos</h2>
          <p className="text-sm sm:text-base text-gray-700 mb-4 leading-relaxed">
            Tenés derecho a:
          </p>
          <div className="grid sm:grid-cols-2 gap-3 sm:gap-4">
            <div className="bg-gray-50 p-4 rounded-xl">
              <p className="font-semibold text-sm sm:text-base mb-1">📋 Acceso</p>
              <p className="text-xs sm:text-sm text-gray-600">
                Solicitar una copia de tu información personal
              </p>
            </div>
            <div className="bg-gray-50 p-4 rounded-xl">
              <p className="font-semibold text-sm sm:text-base mb-1">✏️ Corrección</p>
              <p className="text-xs sm:text-sm text-gray-600">
                Actualizar información incorrecta o incompleta
              </p>
            </div>
            <div className="bg-gray-50 p-4 rounded-xl">
              <p className="font-semibold text-sm sm:text-base mb-1">🗑️ Eliminación</p>
              <p className="text-xs sm:text-sm text-gray-600">
                Solicitar la eliminación de tus datos
              </p>
            </div>
            <div className="bg-gray-50 p-4 rounded-xl">
              <p className="font-semibold text-sm sm:text-base mb-1">🚫 Objeción</p>
              <p className="text-xs sm:text-sm text-gray-600">
                Oponerte al procesamiento de tu información
              </p>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-gray-600 mt-4">
            Para ejercer cualquiera de estos derechos, contactanos a: 
            <a href="mailto:info@newttopia.com" className="font-semibold underline ml-1">
              info@newttopia.com
            </a>
          </p>
        </div>

        {/* Cambios en la Política */}
        <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 mb-6 sm:mb-8">
          <h2 className="text-xl sm:text-2xl font-bold mb-4">
            Cambios en esta Política
          </h2>
          <p className="text-sm sm:text-base text-gray-700 leading-relaxed">
            Podemos actualizar esta política de privacidad ocasionalmente. Te notificaremos sobre 
            cambios significativos publicando la nueva política en esta página y actualizando la 
            fecha de "Última actualización".
          </p>
        </div>

        {/* Contacto */}
        <div className="bg-black text-white rounded-2xl p-6 sm:p-8 text-center">
          <h2 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">
            ¿Preguntas sobre Privacidad?
          </h2>
          <p className="text-sm sm:text-base text-gray-300 mb-4 sm:mb-6">
            Si tenés alguna pregunta sobre nuestra política de privacidad, no dudes en contactarnos.
          </p>
          <div className="space-y-2 text-sm sm:text-base">
            <p>📧 <a href="mailto:info@newttopia.com" className="underline font-semibold">info@newttopia.com</a></p>
            <p>📱 <a href="tel:+543516162693" className="underline font-semibold">+54 351 616 2993</a></p>
            <p>📍 Carlos Paz, Córdoba, Argentina</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Privacy;