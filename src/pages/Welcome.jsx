import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';
import { FiGift, FiShoppingBag, FiCopy, FiCheck } from 'react-icons/fi';

const Welcome = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [welcomeCoupon, setWelcomeCoupon] = useState(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    fetchWelcomeCoupon();
  }, [user, navigate]);

  const fetchWelcomeCoupon = async () => {
    try {
      const q = query(
        collection(db, 'coupons'),
        where('userId', '==', user.uid),
        where('isWelcomeCoupon', '==', true)
      );
      
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        const couponData = querySnapshot.docs[0].data();
        setWelcomeCoupon(couponData);
      }
    } catch (error) {
      console.error('Error al cargar cupón:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCoupon = () => {
    if (welcomeCoupon) {
      navigator.clipboard.writeText(welcomeCoupon.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 sm:h-16 sm:w-16 border-4 border-black border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 pt-20 sm:pt-24 pb-12 sm:pb-16 px-4 sm:px-6">
      <div className="container mx-auto max-w-4xl">
        {/* Header - RESPONSIVE */}
        <div className="text-center mb-8 sm:mb-12 animate-fade-in-down">
          <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 bg-gradient-to-br from-green-400 to-green-600 rounded-full mb-4 sm:mb-6 shadow-2xl animate-bounce">
            <FiGift className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-white" />
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black mb-3 sm:mb-4 px-4">
            ¡Bienvenido{user?.displayName ? `, ${user.displayName}` : ''}! 🎉
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-gray-600 px-4">
            Gracias por unirte a NewttopiaCompany
          </p>
        </div>

        {/* Cupón de bienvenida - RESPONSIVE */}
        {welcomeCoupon && (
          <div className="bg-gradient-to-r from-black to-gray-800 rounded-2xl sm:rounded-3xl p-6 sm:p-8 md:p-12 mb-6 sm:mb-8 shadow-2xl animate-scale-in">
            <div className="text-white text-center">
              <h2 className="text-2xl sm:text-3xl font-bold mb-3 sm:mb-4">
                Tu Regalo de Bienvenida
              </h2>
              <p className="text-lg sm:text-xl mb-6 sm:mb-8 text-gray-300">
                {welcomeCoupon.discountValue}% de descuento en tu primera compra
              </p>

              {/* Cupón - RESPONSIVE */}
              <div className="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 max-w-md mx-auto">
                <p className="text-xs sm:text-sm text-gray-600 mb-2">Tu código de descuento</p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
                  <span className="text-2xl sm:text-3xl font-black text-black font-mono tracking-wider">
                    {welcomeCoupon.code}
                  </span>
                  <button
                    onClick={handleCopyCoupon}
                    className="p-2.5 sm:p-3 bg-black text-white rounded-lg hover:bg-gray-800 transition-all"
                  >
                    {copied ? <FiCheck className="w-4 h-4 sm:w-5 sm:h-5" /> : <FiCopy className="w-4 h-4 sm:w-5 sm:h-5" />}
                  </button>
                </div>
              </div>

              {/* Condiciones - RESPONSIVE */}
              <div className="mt-4 sm:mt-6 text-xs sm:text-sm text-gray-300 space-y-1 px-4">
                <p>✓ Compra mínima: ${welcomeCoupon.minPurchase?.toLocaleString('es-AR')}</p>
                <p>✓ Descuento máximo: ${welcomeCoupon.maxDiscount?.toLocaleString('es-AR')}</p>
                <p>✓ Válido hasta: {welcomeCoupon.validUntil?.toDate?.().toLocaleDateString('es-AR')}</p>
              </div>
            </div>
          </div>
        )}

        {/* Beneficios - RESPONSIVE */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mb-8 sm:mb-12">
          {[
            {
              title: 'Envíos Gratis',
              description: 'En compras superiores a $50.000',
              icon: '🚚'
            },
            {
              title: 'Ofertas Exclusivas',
              description: 'Recibí descuentos especiales por email',
              icon: '💌'
            },
            {
              title: 'Acumulá Puntos',
              description: 'Gana recompensas con cada compra',
              icon: '⭐'
            }
          ].map((benefit, index) => (
            <div
              key={index}
              className="bg-white rounded-xl sm:rounded-2xl p-5 sm:p-6 shadow-lg text-center hover:shadow-xl transition-all transform hover:-translate-y-1"
            >
              <div className="text-3xl sm:text-4xl mb-2 sm:mb-3">{benefit.icon}</div>
              <h3 className="font-bold text-base sm:text-lg mb-1 sm:mb-2">{benefit.title}</h3>
              <p className="text-xs sm:text-sm text-gray-600">{benefit.description}</p>
            </div>
          ))}
        </div>

        {/* CTA - RESPONSIVE */}
        <div className="text-center space-y-3 sm:space-y-4">
          <Link
            to="/shop"
            className="inline-flex items-center justify-center gap-2 sm:gap-3 bg-black text-white px-8 sm:px-10 py-4 sm:py-5 rounded-full font-bold text-base sm:text-lg hover:bg-gray-800 transition-all shadow-xl hover:shadow-2xl transform hover:scale-105 w-full sm:w-auto max-w-sm"
          >
            <FiShoppingBag className="w-5 h-5 sm:w-6 sm:h-6" />
            Comenzar a comprar
          </Link>
          <p className="text-sm sm:text-base text-gray-600">
            o{' '}
            <Link to="/" className="text-black font-semibold underline">
              volver al inicio
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Welcome;
