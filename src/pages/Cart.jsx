import { Link, useNavigate } from 'react-router-dom';
import { useCartStore } from '../store/useCartStore';
import CartItem from '../components/CartItem';
import { FiShoppingBag, FiArrowRight, FiTrash2 } from 'react-icons/fi';
import Breadcrumbs from '../components/Breadcrumbs';
import CouponInput from '../components/CouponInput';
import { useCouponStore } from '../store/useCouponStore';

const Cart = () => {
  const navigate = useNavigate();
  const { items, getTotal, clearCart } = useCartStore();
  const total = getTotal();

  // Obtener descuento del store de cupones
  const discount = useCouponStore(state => state.discount);
  const finalTotal = total - discount;

  const handleCheckout = () => {
    navigate('/checkout');
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 pt-16 sm:pt-20 md:pt-24 pb-8 sm:pb-12 md:pb-16">
        <div className="container mx-auto px-3 sm:px-4">
          <Breadcrumbs />

          <div className="max-w-md mx-auto text-center py-12 sm:py-16 md:py-20">
            <FiShoppingBag className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 mx-auto text-gray-300 mb-4 sm:mb-6" />
            <h2 className="text-2xl sm:text-3xl font-bold mb-3 sm:mb-4">Tu carrito está vacío</h2>
            <p className="text-sm sm:text-base text-gray-600 mb-6 sm:mb-8 px-4">
              Agrega productos a tu carrito para continuar con la compra
            </p>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 bg-black text-white px-6 sm:px-8 py-3 sm:py-4 rounded-lg font-semibold hover:bg-gray-800 transition-all text-sm sm:text-base"
            >
              Ir a la tienda
              <FiArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-16 sm:pt-20 md:pt-24 pb-8 sm:pb-12 md:pb-16">
      <div className="w-full max-w-7xl mx-auto px-3 sm:px-4 lg:px-6">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 sm:mb-6 md:mb-8">
          Carrito de Compras
        </h1>

        <div className="flex flex-col lg:grid lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
          {/* Cart Items */}
          <div className="w-full lg:col-span-2 space-y-3 sm:space-y-4">
            {items.map((item, index) => (
              <CartItem key={`${item.id}-${item.size}-${index}`} item={item} />
            ))}

            <button
              onClick={clearCart}
              className="flex items-center gap-2 text-red-500 hover:text-red-700 transition-colors mt-3 sm:mt-4 text-sm sm:text-base"
            >
              <FiTrash2 className="w-4 h-4 sm:w-5 sm:h-5" />
              Vaciar carrito
            </button>
          </div>

          {/* Order Summary - Columna Derecha */}
          <div className="w-full lg:col-span-1">
            <div className="bg-white rounded-lg p-4 sm:p-5 md:p-6 shadow-md lg:sticky lg:top-24 w-full">
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold mb-4 sm:mb-5 md:mb-6">
                Resumen del Pedido
              </h2>

              {/* Detalle del Pedido (Subtotal, Descuento, Envío) */}
              <div className="space-y-2 sm:space-y-3 mb-4 sm:mb-5 md:mb-6 pb-4 sm:pb-5 md:pb-6 border-b border-gray-200">
                <div className="flex justify-between text-gray-600 text-sm sm:text-base">
                  <span>Subtotal</span>
                  <span className="font-medium">${total.toLocaleString('es-AR')}</span>
                </div>
                
                {/* Mostrar Descuento solo si es > 0 */}
                {discount > 0 && (
                  <div className="flex justify-between text-green-600 font-semibold text-sm sm:text-base">
                    <span>Descuento</span>
                    <span>-${discount.toLocaleString('es-AR')}</span>
                  </div>
                )}
                
                <div className="flex justify-between text-gray-600 text-sm sm:text-base">
                  <span>Envío</span>
                  <span>A calcular</span>
                </div>
              </div>

              {/* Total Final */}
              <div className="flex justify-between text-lg sm:text-xl font-bold mb-4 sm:mb-5 md:mb-6">
                <span>Total</span>
                <span className="text-green-600">${finalTotal.toLocaleString('es-AR')}</span>
              </div>

              {/* Mensaje de ahorro */}
              {discount > 0 && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-2 sm:p-3 mb-4">
                  <p className="text-xs sm:text-sm text-green-800 font-semibold text-center">
                    🎉 ¡Estás ahorrando ${discount.toLocaleString('es-AR')}!
                  </p>
                </div>
              )}

              {/* Botón Finalizar Compra */}
              <button
                onClick={handleCheckout}
                className="w-full bg-black text-white py-3 sm:py-4 rounded-lg font-semibold hover:bg-gray-800 transition-all flex items-center justify-center gap-2 mb-3 sm:mb-4 text-sm sm:text-base"
              >
                Finalizar Compra
                <FiArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              <Link
                to="/shop"
                className="block text-center text-gray-600 hover:text-black transition-colors mb-4 sm:mb-6 text-sm sm:text-base"
              >
                Continuar comprando
              </Link>
              
              {/* Input de Cupón */}
              <div className="mb-4 sm:mb-6 md:mb-8">
                <CouponInput cartTotal={total} cartItems={items} />
              </div>
              
              {/* Trust Badges */}
              <div className="pt-4 sm:pt-5 md:pt-6 border-t border-gray-200 space-y-2 sm:space-y-3 text-xs sm:text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full flex-shrink-0"></div>
                  <span>Pago seguro</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full flex-shrink-0"></div>
                  <span>Envío rápido</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full flex-shrink-0"></div>
                  <span>Devolución fácil</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;