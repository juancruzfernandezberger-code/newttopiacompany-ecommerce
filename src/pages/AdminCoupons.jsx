import { useState, useEffect } from 'react';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../config/firebase';
import { FiTag, FiPlus, FiEdit, FiTrash2, FiCheck, FiX } from 'react-icons/fi';

const AdminCoupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);

  const [couponForm, setCouponForm] = useState({
    code: '',
    discountType: 'percentage',
    discountValue: '',
    minPurchase: '',
    maxDiscount: '',
    validFrom: '',
    validUntil: '',
    usageLimit: '',
    active: true,
    categories: []
  });

  useEffect(() => {
    fetchCoupons();
  }, []);

  const fetchCoupons = async () => {
    try {
      setLoading(true);
      const couponsSnapshot = await getDocs(collection(db, 'coupons'));
      const couponsData = couponsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setCoupons(couponsData);
    } catch (error) {
      console.error('Error al cargar cupones:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setCouponForm({
      ...couponForm,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSaveCoupon = async (e) => {
    e.preventDefault();

    try {
      const couponData = {
        code: couponForm.code.toUpperCase(),
        discountType: couponForm.discountType,
        discountValue: parseFloat(couponForm.discountValue),
        minPurchase: parseFloat(couponForm.minPurchase) || 0,
        maxDiscount: parseFloat(couponForm.maxDiscount) || null,
        validFrom: new Date(couponForm.validFrom),
        validUntil: new Date(couponForm.validUntil),
        usageLimit: parseInt(couponForm.usageLimit) || null,
        usedCount: 0,
        active: couponForm.active,
        categories: couponForm.categories,
        createdAt: serverTimestamp()
      };

      if (editingCoupon) {
        await updateDoc(doc(db, 'coupons', editingCoupon.id), couponData);
      } else {
        await addDoc(collection(db, 'coupons'), couponData);
      }

      fetchCoupons();
      resetForm();
      setShowModal(false);
      alert('Cupón guardado exitosamente');
    } catch (error) {
      console.error('Error al guardar cupón:', error);
      alert('Error al guardar el cupón');
    }
  };

  const handleEditCoupon = (coupon) => {
    setEditingCoupon(coupon);
    setCouponForm({
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue.toString(),
      minPurchase: coupon.minPurchase?.toString() || '',
      maxDiscount: coupon.maxDiscount?.toString() || '',
      validFrom: coupon.validFrom?.toDate?.().toISOString().split('T')[0] || '',
      validUntil: coupon.validUntil?.toDate?.().toISOString().split('T')[0] || '',
      usageLimit: coupon.usageLimit?.toString() || '',
      active: coupon.active,
      categories: coupon.categories || []
    });
    setShowModal(true);
  };

  const handleDeleteCoupon = async (couponId) => {
    if (window.confirm('¿Estás seguro de eliminar este cupón?')) {
      try {
        await deleteDoc(doc(db, 'coupons', couponId));
        fetchCoupons();
      } catch (error) {
        console.error('Error al eliminar cupón:', error);
      }
    }
  };

  const resetForm = () => {
    setCouponForm({
      code: '',
      discountType: 'percentage',
      discountValue: '',
      minPurchase: '',
      maxDiscount: '',
      validFrom: '',
      validUntil: '',
      usageLimit: '',
      active: true,
      categories: []
    });
    setEditingCoupon(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold mb-2">Gestión de Cupones</h2>
          <p className="text-gray-600">{coupons.length} cupones creados</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
          className="bg-black text-white px-6 py-3 rounded-xl font-semibold hover:bg-gray-800 transition-all flex items-center gap-2"
        >
          <FiPlus />
          Crear Cupón
        </button>
      </div>

      {/* Tabla de cupones */}
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left py-4 px-6 font-semibold">Código</th>
                <th className="text-left py-4 px-6 font-semibold">Descuento</th>
                <th className="text-left py-4 px-6 font-semibold">Compra Mín.</th>
                <th className="text-left py-4 px-6 font-semibold">Válido Hasta</th>
                <th className="text-left py-4 px-6 font-semibold">Usos</th>
                <th className="text-left py-4 px-6 font-semibold">Estado</th>
                <th className="text-left py-4 px-6 font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {coupons.map(coupon => (
                <tr key={coupon.id} className="border-b hover:bg-gray-50">
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2">
                      <FiTag className="text-gray-400" />
                      <span className="font-mono font-bold">{coupon.code}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    {coupon.discountType === 'percentage' 
                      ? `${coupon.discountValue}%`
                      : `$${coupon.discountValue.toLocaleString('es-AR')}`
                    }
                  </td>
                  <td className="py-4 px-6">
                    ${coupon.minPurchase?.toLocaleString('es-AR') || 0}
                  </td>
                  <td className="py-4 px-6">
                    {coupon.validUntil?.toDate?.().toLocaleDateString('es-AR') || 'N/A'}
                  </td>
                  <td className="py-4 px-6">
                    {coupon.usedCount || 0} / {coupon.usageLimit || '∞'}
                  </td>
                  <td className="py-4 px-6">
                    {coupon.active ? (
                      <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-bold">
                        Activo
                      </span>
                    ) : (
                      <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-xs font-bold">
                        Inactivo
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEditCoupon(coupon)}
                        className="text-blue-600 hover:text-blue-800 p-2"
                      >
                        <FiEdit className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleDeleteCoupon(coupon.id)}
                        className="text-red-600 hover:text-red-800 p-2"
                      >
                        <FiTrash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de Cupón */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">
                  {editingCoupon ? 'Editar Cupón' : 'Crear Cupón'}
                </h2>
                <button
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="text-gray-500 hover:text-black"
                >
                  <FiX className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSaveCoupon} className="space-y-4">
                <div>
                  <label className="block text-sm font-bold mb-2">Código del Cupón *</label>
                  <input
                    type="text"
                    name="code"
                    value={couponForm.code}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl uppercase font-mono"
                    placeholder="VERANO2024"
                    required
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold mb-2">Tipo de Descuento *</label>
                    <select
                      name="discountType"
                      value={couponForm.discountType}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl"
                    >
                      <option value="percentage">Porcentaje (%)</option>
                      <option value="fixed">Monto Fijo ($)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-bold mb-2">Valor del Descuento *</label>
                    <input
                      type="number"
                      name="discountValue"
                      value={couponForm.discountValue}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl"
                      placeholder={couponForm.discountType === 'percentage' ? '20' : '5000'}
                      required
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold mb-2">Compra Mínima ($)</label>
                    <input
                      type="number"
                      name="minPurchase"
                      value={couponForm.minPurchase}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl"
                      placeholder="10000"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold mb-2">Descuento Máximo ($)</label>
                    <input
                      type="number"
                      name="maxDiscount"
                      value={couponForm.maxDiscount}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl"
                      placeholder="5000"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold mb-2">Válido Desde *</label>
                    <input
                      type="date"
                      name="validFrom"
                      value={couponForm.validFrom}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold mb-2">Válido Hasta *</label>
                    <input
                      type="date"
                      name="validUntil"
                      value={couponForm.validUntil}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold mb-2">Límite de Usos</label>
                  <input
                    type="number"
                    name="usageLimit"
                    value={couponForm.usageLimit}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl"
                    placeholder="Dejar vacío para uso ilimitado"
                  />
                </div>

                <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
                  <input
                    type="checkbox"
                    name="active"
                    checked={couponForm.active}
                    onChange={handleInputChange}
                    className="w-5 h-5"
                  />
                  <label className="font-semibold">Cupón activo</label>
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      resetForm();
                    }}
                    className="flex-1 bg-gray-100 text-black px-6 py-3 rounded-xl font-semibold hover:bg-gray-200"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-black text-white px-6 py-3 rounded-xl font-semibold hover:bg-gray-800 flex items-center justify-center gap-2"
                  >
                    <FiCheck />
                    {editingCoupon ? 'Actualizar' : 'Crear'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCoupons;