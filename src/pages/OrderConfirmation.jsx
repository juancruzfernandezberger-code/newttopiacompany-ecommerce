import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { FiCheckCircle, FiPackage, FiMail } from 'react-icons/fi';

const OrderConfirmation = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const orderDoc = doc(db, 'orders', orderId);
        const orderSnapshot = await getDoc(orderDoc);
        
        if (orderSnapshot.exists()) {
          setOrder({ id: orderSnapshot.id, ...orderSnapshot.data() });
        }
      } catch (error) {
        console.error('Error al cargar el pedido:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId]);

  if (loading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-4 border-black border-t-transparent"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen pt-24 flex flex-col items-center justify-center">
        <h2 className="text-2xl font-bold mb-4">Pedido no encontrado</h2>
        <Link to="/" className="text-black underline">Volver al inicio</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-16">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto">
          {/* Success Message */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4 animate-bounce">
              <FiCheckCircle className="w-10 h-10 text-green-500" />
            </div>
            <h1 className="text-4xl font-bold mb-4">¡Pedido Confirmado!</h1>
            <p className="text-gray-600 text-lg">
              Gracias por tu compra, {order.customer.name}
            </p>
          </div>

          {/* Order Details Card */}
          <div className="bg-white rounded-lg shadow-md p-8 mb-6">
            <div className="flex items-center justify-between mb-6 pb-6 border-b">
              <div>
                <p className="text-sm text-gray-500 mb-1">Número de pedido</p>
                <p className="text-xl font-bold">#{orderId.slice(0, 8).toUpperCase()}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500 mb-1">Estado</p>
                <span className="inline-block bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm font-medium">
                  {order.status === 'pendiente' ? 'Pendiente' : order.status}
                </span>
              </div>
            </div>

            {/* Customer Info */}
            <div className="mb-6">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <FiMail className="w-5 h-5" />
                Información de contacto
              </h3>
              <div className="bg-gray-50 rounded-lg p-4 space-y-2 text-sm">
                <p><span className="font-medium">Email:</span> {order.customer.email}</p>
                <p><span className="font-medium">Teléfono:</span> {order.customer.phone}</p>
                {order.deliveryMethod === 'envio' && (
                  <p><span className="font-medium">Dirección:</span> {order.customer.address}, {order.customer.city}, CP: {order.customer.postalCode}</p>
                )}
              </div>
            </div>

            {/* Delivery & Payment */}
            <div className="grid md:grid-cols-2 gap-4 mb-6">
              <div>
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <FiPackage className="w-5 h-5" />
                  Entrega
                </h3>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm capitalize">{order.deliveryMethod === 'envio' ? 'Envío a domicilio' : 'Retiro en tienda'}</p>
                </div>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Pago</h3>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm capitalize">{order.paymentMethod}</p>
                </div>
              </div>
            </div>

            {/* Order Items */}
            <div className="mb-6">
              <h3 className="font-semibold mb-3">Productos</h3>
              <div className="space-y-3">
                {order.items.map((item, index) => (
                  <div key={index} className="flex justify-between items-center bg-gray-50 rounded-lg p-3">
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-gray-600">Talle: {item.size} | Cantidad: {item.quantity}</p>
                    </div>
                    <p className="font-semibold">${(item.price * item.quantity).toLocaleString('es-AR')}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Total */}
            <div className="border-t pt-4">
              <div className="flex justify-between text-2xl font-bold">
                <span>Total</span>
                <span>${order.total.toLocaleString('es-AR')}</span>
              </div>
            </div>
          </div>

          {/* Payment Instructions */}
          {order.paymentMethod === 'transferencia' && (
            <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-6 mb-6">
              <h3 className="font-bold text-lg mb-3">Instrucciones de Pago</h3>
              <p className="mb-4">Por favor realiza la transferencia a la siguiente cuenta:</p>
              <div className="bg-white rounded-lg p-4 space-y-2 text-sm">
                <p><span className="font-medium">Banco:</span> Banco Ejemplo</p>
                <p><span className="font-medium">CBU:</span> 0000003100010000000001</p>
                <p><span className="font-medium">Alias:</span> NEWTTOPIA.SHOP</p>
                <p><span className="font-medium">Titular:</span> NewttopiaCompany</p>
                <p><span className="font-medium">Monto:</span> ${order.total.toLocaleString('es-AR')}</p>
              </div>
              <p className="mt-4 text-sm text-gray-700">
                Una vez realizada la transferencia, envía el comprobante a <strong>ventas@newttopia.com</strong> con tu número de pedido.
              </p>
            </div>
          )}

          {/* Next Steps */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h3 className="font-bold text-lg mb-4">¿Qué sigue?</h3>
            <ol className="space-y-3">
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-black text-white rounded-full flex items-center justify-center text-sm">1</span>
                <span>Recibirás un email de confirmación a {order.customer.email}</span>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-black text-white rounded-full flex items-center justify-center text-sm">2</span>
                <span>Procesaremos tu pedido en las próximas 24-48 horas</span>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-black text-white rounded-full flex items-center justify-center text-sm">3</span>
                <span>
                  {order.deliveryMethod === 'envio' 
                    ? 'Te enviaremos un código de seguimiento cuando despachemos tu pedido'
                    : 'Te notificaremos cuando tu pedido esté listo para retirar'}
                </span>
              </li>
            </ol>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Link
              to="/shop"
              className="flex-1 bg-black text-white py-4 rounded-lg font-semibold hover:bg-gray-800 transition-all text-center"
            >
              Seguir Comprando
            </Link>
            <Link
              to="/"
              className="flex-1 bg-white text-black py-4 rounded-lg font-semibold border-2 border-black hover:bg-gray-50 transition-all text-center"
            >
              Volver al Inicio
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;