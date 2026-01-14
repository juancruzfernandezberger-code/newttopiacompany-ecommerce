import { useState } from 'react';
import { useCouponStore } from '../store/useCouponStore';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';
import { FiCheck, FiX, FiTag } from 'react-icons/fi';

const CouponInput = ({ cartTotal, cartItems }) => {
  const [couponCode, setCouponCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { applyCoupon, removeCoupon, appliedCoupon, discount } = useCouponStore();

  const validateCoupon = async () => {
    if (!couponCode.trim()) {
      setError('Ingresa un código de cupón');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Buscar cupón en Firestore
      const couponsRef = collection(db, 'coupons');
      const q = query(couponsRef, where('code', '==', couponCode.toUpperCase()));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        setError('Cupón no válido');
        setLoading(false);
        return;
      }

      const couponDoc = querySnapshot.docs[0];
      const coupon = { id: couponDoc.id, ...couponDoc.data() };

      // Validaciones
      if (!coupon.active) {
        setError('Este cupón no está activo');
        setLoading(false);
        return;
      }

      // Validar fecha de expiración
      if (coupon.expiresAt) {
        const expirationDate = coupon.expiresAt.toDate();
        if (expirationDate < new Date()) {
          setError('Este cupón ha expirado');
          setLoading(false);
          return;
        }
      }

      // Validar límite de uso
      if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
        setError('Este cupón ha alcanzado su límite de uso');
        setLoading(false);
        return;
      }

      // Validar compra mínima
      if (coupon.minPurchase && cartTotal < coupon.minPurchase) {
        setError(`Compra mínima de $${coupon.minPurchase.toLocaleString('es-AR')}`);
        setLoading(false);
        return;
      }

      // Validar categorías
      if (coupon.applicableCategories && coupon.applicableCategories.length > 0) {
        const hasValidCategory = cartItems.some(item =>
          coupon.applicableCategories.includes(item.category)
        );
        
        if (!hasValidCategory) {
          setError('Este cupón no es válido para los productos en tu carrito');
          setLoading(false);
          return;
        }
      }

      // Aplicar cupón
      applyCoupon(coupon, cartTotal, cartItems);
      setCouponCode('');
      setError('');
    } catch (err) {
      console.error('Error al validar cupón:', err);
      setError('Error al validar el cupón');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    removeCoupon();
    setCouponCode('');
    setError('');
  };

  // Si ya hay un cupón aplicado
  if (appliedCoupon) {
    return (
      <div className="w-full">
        <div className="flex items-center justify-between gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <FiCheck className="w-4 h-4 sm:w-5 sm:h-5 text-green-600 flex-shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-xs sm:text-sm font-semibold text-green-800 truncate">
                {appliedCoupon.code}
              </p>
              <p className="text-xs text-green-600">
                Ahorro: ${discount.toLocaleString('es-AR')}
              </p>
            </div>
          </div>
          <button
            onClick={handleRemoveCoupon}
            className="p-1.5 text-green-600 hover:bg-green-100 rounded transition-colors flex-shrink-0"
            aria-label="Quitar cupón"
          >
            <FiX className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>
      </div>
    );
  }

  // Formulario para ingresar cupón
  return (
    <div className="w-full">
      <div className="mb-2 flex items-center gap-2">
        <FiTag className="w-4 h-4 text-gray-500" />
        <label className="text-sm font-semibold text-gray-700">
          ¿Tenés un cupón?
        </label>
      </div>

      {/* Layout Mobile: Input y botón apilados */}
      <div className="flex flex-col sm:hidden gap-2 w-full">
        <input
          type="text"
          value={couponCode}
          onChange={(e) => {
            setCouponCode(e.target.value.toUpperCase());
            setError('');
          }}
          placeholder="INGRESÁ TU CÓDIGO"
          className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent uppercase"
          disabled={loading}
        />
        <button
          onClick={validateCoupon}
          disabled={loading || !couponCode.trim()}
          className="w-full bg-black text-white px-4 py-2.5 rounded-lg font-semibold hover:bg-gray-800 transition-all disabled:bg-gray-300 disabled:cursor-not-allowed text-sm"
        >
          {loading ? 'Validando...' : 'Aplicar'}
        </button>
      </div>

      {/* Layout Tablet/Desktop: Input y botón en línea */}
      <div className="hidden sm:flex gap-2 w-full">
        <input
          type="text"
          value={couponCode}
          onChange={(e) => {
            setCouponCode(e.target.value.toUpperCase());
            setError('');
          }}
          placeholder="CÓDIGO"
          className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent uppercase min-w-0"
          disabled={loading}
        />
        <button
          onClick={validateCoupon}
          disabled={loading || !couponCode.trim()}
          className="bg-black text-white px-4 py-2 rounded-lg font-semibold hover:bg-gray-800 transition-all disabled:bg-gray-300 disabled:cursor-not-allowed text-sm whitespace-nowrap flex-shrink-0"
        >
          {loading ? 'Validando...' : 'Aplicar'}
        </button>
      </div>

      {/* Mensaje de error */}
      {error && (
        <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-xs sm:text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Código de ejemplo (opcional) */}
      <p className="mt-2 text-xs text-gray-500">
        Ejemplo: PRIMAVERA25
      </p>
    </div>
  );
};

export default CouponInput;