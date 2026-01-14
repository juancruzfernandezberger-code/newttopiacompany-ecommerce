import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCartStore } from '../store/useCartStore';
import { useCouponStore } from '../store/useCouponStore';
import { collection, addDoc, serverTimestamp, doc, getDoc, updateDoc, increment, query, where, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';
import { FiCheck, FiCreditCard, FiPackage, FiTruck, FiX, FiDownload, FiPrinter } from 'react-icons/fi';
import Breadcrumbs from '../components/Breadcrumbs';
import emailjs from '@emailjs/browser';

const Checkout = () => {
  const navigate = useNavigate();
  const { items, getTotal, clearCart } = useCartStore();
  const { discount, appliedCoupon, removeCoupon } = useCouponStore();
  
  const subtotal = getTotal();
  const finalTotal = subtotal - discount;

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showTicket, setShowTicket] = useState(false);
  const [orderDetails, setOrderDetails] = useState(null);

  const [customerData, setCustomerData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    notes: ''
  });

  const [paymentMethod, setPaymentMethod] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState('');

  const handleInputChange = (e) => {
    setCustomerData({
      ...customerData,
      [e.target.name]: e.target.value
    });
  };

  // Función para enviar email de confirmación
  const sendOrderConfirmationEmail = async (orderData) => {
    try {
      const itemsList = orderData.items.map(item => 
        `<div style="padding: 15px; background: #f5f5f5; margin: 10px 0; border-radius: 8px;">
          <strong style="font-size: 16px;">${item.name}</strong><br>
          <span style="color: #666;">Talle: ${item.size} | Cantidad: ${item.quantity}</span><br>
          <strong style="color: #000;">$${(item.price * item.quantity).toLocaleString('es-AR')}</strong>
        </div>`
      ).join('');

      const templateParams = {
        to_email: orderData.customer.email,
        customer_name: orderData.customer.name,
        order_id: orderData.orderId.slice(-8).toUpperCase(),
        order_date: new Date().toLocaleDateString('es-AR'),
        payment_method: orderData.paymentMethod === 'transferencia' ? 'Transferencia Bancaria' :
                        orderData.paymentMethod === 'efectivo' ? 'Efectivo' : 'MercadoPago',
        delivery_method: orderData.deliveryMethod === 'envio' ? 'Envío a domicilio' : 'Retiro en tienda',
        customer_address: orderData.customer.address,
        customer_city: orderData.customer.city,
        customer_postal: orderData.customer.postalCode,
        order_items: itemsList,
        order_subtotal: orderData.subtotal.toLocaleString('es-AR'),
        order_discount: orderData.discount.toLocaleString('es-AR'),
        coupon_code: orderData.couponCode || 'Sin cupón',
        order_total: orderData.total.toLocaleString('es-AR'),
        customer_notes: orderData.customer.notes || 'Sin notas'
      };

      // Reemplaza con tus credenciales de EmailJS
      await emailjs.send(
        'service_38h93bl',
        'template_0nj0wxs',
        templateParams,
        'ov3KPebsEg687yziV'
      );

      console.log('✅ Email enviado a:', orderData.customer.email);
    } catch (error) {
      console.error('❌ Error al enviar email:', error);
    }
  };

  // Actualizar contador de compras del cliente
  const updateCustomerPurchaseCount = async (customerEmail, orderTotal) => {
    try {
      const customersRef = collection(db, 'customers');
      const q = query(customersRef, where('email', '==', customerEmail.toLowerCase()));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        const customerDoc = querySnapshot.docs[0];
        await updateDoc(doc(db, 'customers', customerDoc.id), {
          totalPurchases: increment(1),
          totalSpent: increment(orderTotal)
        });
      }
    } catch (error) {
      console.error('Error actualizando cliente:', error);
    }
  };

  const validateStock = async (items) => {
    const invalidProducts = [];
    
    for (const item of items) {
      try {
        const productDoc = doc(db, 'products', item.id);
        const productSnapshot = await getDoc(productDoc);
        
        if (productSnapshot.exists()) {
          const product = productSnapshot.data();
          if (product.stock < item.quantity) {
            invalidProducts.push(item.name);
          }
        } else {
          invalidProducts.push(item.name);
        }
      } catch (error) {
        console.error('Error validando stock:', error);
        invalidProducts.push(item.name);
      }
    }
    
    return {
      valid: invalidProducts.length === 0,
      products: invalidProducts
    };
  };

  const updateProductStock = async (items) => {
    for (const item of items) {
      try {
        const productDoc = doc(db, 'products', item.id);
        const productSnapshot = await getDoc(productDoc);
        
        if (productSnapshot.exists()) {
          const currentStock = productSnapshot.data().stock;
          const newStock = Math.max(0, currentStock - item.quantity);
          
          await updateDoc(productDoc, {
            stock: newStock
          });
        }
      } catch (error) {
        console.error('Error actualizando stock:', error);
      }
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    if (!orderDetails) return;

    const ticketText = `
═══════════════════════════════════════
          TICKET DE COMPRA - NEWTTOPIA
═══════════════════════════════════════

Pedido #: ${orderDetails.orderId.slice(-8).toUpperCase()}
Fecha: ${orderDetails.orderDate}

───────────────────────────────────────
DATOS DEL CLIENTE
───────────────────────────────────────
Nombre: ${orderDetails.customer.name}
Email: ${orderDetails.customer.email}
Teléfono: ${orderDetails.customer.phone}
Dirección: ${orderDetails.customer.address}
Ciudad: ${orderDetails.customer.city}
CP: ${orderDetails.customer.postalCode}

───────────────────────────────────────
PRODUCTOS
───────────────────────────────────────
${orderDetails.items.map(item => `
${item.name}
Talle: ${item.size} | Cantidad: ${item.quantity}
Precio: $${item.price.toLocaleString('es-AR')}
Subtotal: $${(item.price * item.quantity).toLocaleString('es-AR')}
`).join('\n')}

───────────────────────────────────────
RESUMEN
───────────────────────────────────────
Subtotal: $${orderDetails.subtotal.toLocaleString('es-AR')}
${orderDetails.discount > 0 ? `Descuento (${orderDetails.couponCode}): -$${orderDetails.discount.toLocaleString('es-AR')}` : ''}

TOTAL: $${orderDetails.total.toLocaleString('es-AR')}

───────────────────────────────────────
MÉTODO DE PAGO
───────────────────────────────────────
${orderDetails.paymentMethod === 'transferencia' ? 'Transferencia Bancaria' : 
  orderDetails.paymentMethod === 'efectivo' ? 'Efectivo' : 'MercadoPago'}

───────────────────────────────────────
MÉTODO DE ENTREGA
───────────────────────────────────────
${orderDetails.deliveryMethod === 'envio' ? 'Envío a domicilio (3-5 días)' : 'Retiro en tienda'}

${orderDetails.customer.notes ? `
───────────────────────────────────────
NOTAS
───────────────────────────────────────
${orderDetails.customer.notes}
` : ''}

═══════════════════════════════════════
    ¡Gracias por tu compra!
    
    📧 info@newttopia.com
    📱 +54 351 616 2993
    📍 Carlos Paz, Córdoba
═══════════════════════════════════════
    `;

    const blob = new Blob([ticketText], { type: 'text/plain;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `newttopia-pedido-${orderDetails.orderId.slice(-8)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const handleSubmitOrder = async () => {
    if (!paymentMethod || !deliveryMethod) {
      alert('Por favor completa todos los campos');
      return;
    }

    setLoading(true);

    try {
      const stockValidation = await validateStock(items);
      
      if (!stockValidation.valid) {
        alert(`Stock insuficiente para: ${stockValidation.products.join(', ')}`);
        setLoading(false);
        return;
      }

      const orderData = {
        customer: customerData,
        items: items.map(item => ({
          id: item.id,
          name: item.name,
          price: item.price,
          size: item.size,
          quantity: item.quantity,
          image: item.image,
          category: item.category
        })),
        subtotal: subtotal,
        discount: discount,
        couponCode: appliedCoupon?.code || null,
        couponDetails: appliedCoupon ? {
          code: appliedCoupon.code,
          type: appliedCoupon.discountType,
          value: appliedCoupon.discountValue,
          discountAmount: discount
        } : null,
        total: finalTotal,
        paymentMethod,
        deliveryMethod,
        status: 'pendiente',
        createdAt: serverTimestamp()
      };

      const docRef = await addDoc(collection(db, 'orders'), orderData);

      const emailOrderData = {
        orderId: docRef.id,
        customer: customerData,
        items: items,
        subtotal: subtotal,
        discount: discount,
        couponCode: appliedCoupon?.code || null,
        total: finalTotal,
        paymentMethod,
        deliveryMethod
      };
      
      await sendOrderConfirmationEmail(emailOrderData);
      await updateCustomerPurchaseCount(customerData.email, finalTotal);

      if (appliedCoupon && appliedCoupon.id) {
        try {
          const couponRef = doc(db, 'coupons', appliedCoupon.id);
          await updateDoc(couponRef, {
            usedCount: increment(1)
          });
        } catch (error) {
          console.error('Error actualizando cupón:', error);
        }
      }

      await updateProductStock(items);

      setOrderDetails({
        orderId: docRef.id,
        orderDate: new Date().toLocaleString('es-AR', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        }),
        customer: customerData,
        items: items,
        subtotal: subtotal,
        discount: discount,
        couponCode: appliedCoupon?.code || null,
        total: finalTotal,
        paymentMethod,
        deliveryMethod
      });

      setShowTicket(true);
      clearCart();
      removeCoupon();

    } catch (error) {
      console.error('Error al crear pedido:', error);
      alert('Hubo un error al procesar tu pedido. Intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0 && !showTicket) {
    navigate('/cart');
    return null;
  }

  // Modal del Ticket
  if (showTicket && orderDetails) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2 sm:p-4 overflow-y-auto">
        <div className="bg-white rounded-lg w-full max-w-2xl my-4 max-h-[95vh] overflow-y-auto">
          <div className="sticky top-0 bg-white border-b px-4 sm:px-6 py-3 sm:py-4 flex justify-between items-center print:hidden z-10">
            <h2 className="text-lg sm:text-2xl font-bold">¡Pedido Confirmado!</h2>
            <button
              onClick={() => navigate('/')}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <FiX className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          </div>

          <div className="p-4 sm:p-6" id="ticket-content">
            <div className="bg-green-50 border border-green-200 rounded-lg p-3 sm:p-4 mb-4 sm:mb-6 text-center print:hidden">
              <div className="text-green-600 text-3xl sm:text-5xl mb-2">✓</div>
              <h3 className="text-base sm:text-xl font-bold text-green-800 mb-1 sm:mb-2">
                ¡Tu pedido ha sido procesado exitosamente!
              </h3>
              <p className="text-xs sm:text-sm text-green-700">
                📧 Te enviamos un email a <strong>{orderDetails.customer.email}</strong>
              </p>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 sm:p-6 border-2 border-dashed border-gray-300">
              <div className="text-center mb-4 sm:mb-6 pb-3 sm:pb-4 border-b-2 border-gray-300">
                <h3 className="text-xl sm:text-3xl font-bold mb-2">NEWTTOPIA</h3>
                <p className="text-sm sm:text-base text-gray-600 font-semibold">TICKET DE COMPRA</p>
                <p className="text-sm sm:text-base text-gray-600 mt-2">#{orderDetails.orderId.slice(-8).toUpperCase()}</p>
                <p className="text-xs sm:text-sm text-gray-500">{orderDetails.orderDate}</p>
              </div>

              <div className="mb-4 sm:mb-6 pb-3 sm:pb-4 border-b border-gray-300">
                <h4 className="font-bold text-base sm:text-lg mb-2 sm:mb-3 flex items-center gap-2">
                  <span>👤</span> Datos del Cliente
                </h4>
                <div className="space-y-1 text-xs sm:text-sm">
                  <p className="break-words"><span className="font-semibold">Nombre:</span> {orderDetails.customer.name}</p>
                  <p className="break-all"><span className="font-semibold">Email:</span> {orderDetails.customer.email}</p>
                  <p><span className="font-semibold">Teléfono:</span> {orderDetails.customer.phone}</p>
                  <p className="break-words"><span className="font-semibold">Dirección:</span> {orderDetails.customer.address}</p>
                  <p><span className="font-semibold">Ciudad:</span> {orderDetails.customer.city} - CP: {orderDetails.customer.postalCode}</p>
                </div>
              </div>

              <div className="mb-4 sm:mb-6 pb-3 sm:pb-4 border-b border-gray-300">
                <h4 className="font-bold text-base sm:text-lg mb-2 sm:mb-3 flex items-center gap-2">
                  <span>🛍️</span> Productos
                </h4>
                <div className="space-y-3 sm:space-y-4">
                  {orderDetails.items.map((item, index) => (
                    <div key={index} className="bg-white rounded p-2 sm:p-3 flex gap-2 sm:gap-3">
                      <img
                        src={item.image || 'https://via.placeholder.com/60'}
                        alt={item.name}
                        className="w-12 h-12 sm:w-16 sm:h-16 object-cover rounded flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-xs sm:text-sm truncate">{item.name}</p>
                        <p className="text-xs text-gray-600">Talle: {item.size}</p>
                        <div className="flex justify-between mt-1 text-xs sm:text-sm">
                          <span>Cant: {item.quantity}</span>
                          <span className="font-semibold">${(item.price * item.quantity).toLocaleString('es-AR')}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mb-4 sm:mb-6 pb-3 sm:pb-4 border-b border-gray-300">
                <h4 className="font-bold text-base sm:text-lg mb-2 sm:mb-3 flex items-center gap-2">
                  <span>💰</span> Resumen de Pago
                </h4>
                <div className="space-y-2 text-xs sm:text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal:</span>
                    <span className="font-semibold">${orderDetails.subtotal.toLocaleString('es-AR')}</span>
                  </div>
                  {orderDetails.discount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span className="font-medium">Descuento ({orderDetails.couponCode}):</span>
                      <span className="font-bold">-${orderDetails.discount.toLocaleString('es-AR')}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-base sm:text-xl font-bold pt-2 border-t border-gray-300">
                    <span>TOTAL:</span>
                    <span className="text-green-600">${orderDetails.total.toLocaleString('es-AR')}</span>
                  </div>
                </div>
              </div>

              <div className="mb-4 sm:mb-6 pb-3 sm:pb-4 border-b border-gray-300">
                <h4 className="font-bold text-base sm:text-lg mb-2 sm:mb-3">Detalles</h4>
                <div className="space-y-2 text-xs sm:text-sm">
                  <div className="flex items-start gap-2">
                    <FiCreditCard className="text-gray-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <span className="font-semibold">Pago: </span>
                      <span>{orderDetails.paymentMethod === 'transferencia' ? 'Transferencia' :
                             orderDetails.paymentMethod === 'efectivo' ? 'Efectivo' : 'MercadoPago'}</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    {orderDetails.deliveryMethod === 'envio' ? 
                      <FiTruck className="text-gray-600 mt-0.5 flex-shrink-0" /> : 
                      <FiPackage className="text-gray-600 mt-0.5 flex-shrink-0" />}
                    <div>
                      <span className="font-semibold">Entrega: </span>
                      <span>{orderDetails.deliveryMethod === 'envio' ? 'Envío a domicilio' : 'Retiro en tienda'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {orderDetails.customer.notes && (
                <div className="mb-4 sm:mb-6 pb-3 sm:pb-4 border-b border-gray-300">
                  <h4 className="font-bold text-base sm:text-lg mb-2">Notas</h4>
                  <p className="text-xs sm:text-sm text-gray-700 italic break-words">{orderDetails.customer.notes}</p>
                </div>
              )}

              <div className="text-center pt-3 sm:pt-4">
                <p className="text-xl sm:text-2xl mb-2">🎉</p>
                <p className="font-bold text-base sm:text-lg">¡Gracias por tu compra!</p>
                <p className="text-xs sm:text-sm text-gray-600 mt-2">
                  📧 info@newttopia.com<br/>
                  📱 +54 351 616 2993<br/>
                  📍 Carlos Paz, Córdoba
                </p>
              </div>
            </div>
          </div>

          <div className="sticky bottom-0 bg-white border-t px-4 sm:px-6 py-3 sm:py-4 flex flex-col sm:flex-row gap-2 sm:gap-3 print:hidden">
            <button
              onClick={handlePrint}
              className="w-full sm:flex-1 bg-gray-600 text-white py-2.5 sm:py-3 rounded-lg font-semibold hover:bg-gray-700 transition-all flex items-center justify-center gap-2 text-sm sm:text-base"
            >
              <FiPrinter /> Imprimir
            </button>
            <button
              onClick={handleDownload}
              className="w-full sm:flex-1 bg-blue-600 text-white py-2.5 sm:py-3 rounded-lg font-semibold hover:bg-blue-700 transition-all flex items-center justify-center gap-2 text-sm sm:text-base"
            >
              <FiDownload /> Descargar
            </button>
            <button
              onClick={() => navigate('/')}
              className="w-full sm:flex-1 bg-black text-white py-2.5 sm:py-3 rounded-lg font-semibold hover:bg-gray-800 transition-all text-sm sm:text-base"
            >
              Volver
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-16 sm:pt-20 md:pt-24 pb-8 sm:pb-12 md:pb-16">
      <div className="w-full max-w-7xl mx-auto px-3 sm:px-4 lg:px-6">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 sm:mb-6 md:mb-8">
          Finalizar Compra
        </h1>

        <div className="flex items-center justify-center mb-8 sm:mb-10 md:mb-12 overflow-x-auto">
          <div className="flex items-center min-w-max px-4">
            <div className={`flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-full text-sm sm:text-base ${step >= 1 ? 'bg-black text-white' : 'bg-gray-300'}`}>1</div>
            <div className={`w-16 sm:w-20 md:w-24 h-1 ${step >= 2 ? 'bg-black' : 'bg-gray-300'}`}></div>
            <div className={`flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-full text-sm sm:text-base ${step >= 2 ? 'bg-black text-white' : 'bg-gray-300'}`}>2</div>
            <div className={`w-16 sm:w-20 md:w-24 h-1 ${step >= 3 ? 'bg-black' : 'bg-gray-300'}`}></div>
            <div className={`flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-full text-sm sm:text-base ${step >= 3 ? 'bg-black text-white' : 'bg-gray-300'}`}>3</div>
          </div>
        </div>

        <div className="flex flex-col lg:grid lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
          <div className="w-full lg:col-span-2">
            <div className="mb-4">
              <Breadcrumbs />
            </div>

            {step === 1 && (
              <div className="bg-white rounded-lg p-4 sm:p-6 shadow-md w-full">
                <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">Datos de Contacto</h2>
                <div className="space-y-3 sm:space-y-4">
                  <div>
                    <label className="block text-xs sm:text-sm font-medium mb-1.5 sm:mb-2">Nombre Completo *</label>
                    <input
                      type="text"
                      name="name"
                      value={customerData.name}
                      onChange={handleInputChange}
                      className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black text-sm sm:text-base"
                      required
                    />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3 sm:gap-4">
                    <div>
                      <label className="block text-xs sm:text-sm font-medium mb-1.5 sm:mb-2">Email *</label>
                      <input
                        type="email"
                        name="email"
                        value={customerData.email}
                        onChange={handleInputChange}
                        className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black text-sm sm:text-base"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs sm:text-sm font-medium mb-1.5 sm:mb-2">Teléfono *</label>
                      <input
                        type="tel"
                        name="phone"
                        value={customerData.phone}
                        onChange={handleInputChange}
                        className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black text-sm sm:text-base"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-medium mb-1.5 sm:mb-2">Dirección *</label>
                    <input
                      type="text"
                      name="address"
                      value={customerData.address}
                      onChange={handleInputChange}
                      className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black text-sm sm:text-base"
                      required
                    />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3 sm:gap-4">
                    <div>
                      <label className="block text-xs sm:text-sm font-medium mb-1.5 sm:mb-2">Ciudad *</label>
                      <input
                        type="text"
                        name="city"
                        value={customerData.city}
                        onChange={handleInputChange}
                        className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black text-sm sm:text-base"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs sm:text-sm font-medium mb-1.5 sm:mb-2">Código Postal *</label>
                      <input
                        type="text"
                        name="postalCode"
                        value={customerData.postalCode}
                        onChange={handleInputChange}
                        className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black text-sm sm:text-base"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-medium mb-1.5 sm:mb-2">Notas (opcional)</label>
                    <textarea
                      name="notes"
                      value={customerData.notes}
                      onChange={handleInputChange}
                      rows="3"
                      className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black text-sm sm:text-base"
                    />
                  </div>
                </div>
                <button
                  onClick={() => {
                    if (customerData.name && customerData.email && customerData.phone && customerData.address && customerData.city && customerData.postalCode) {
                      setStep(2);
                    } else {
                      alert('Por favor completa todos los campos obligatorios');
                    }
                  }}
                  className="w-full mt-4 sm:mt-6 bg-black text-white py-3 sm:py-4 rounded-lg font-semibold hover:bg-gray-800 transition-all text-sm sm:text-base"
                >
                  Continuar
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="bg-white rounded-lg p-4 sm:p-6 shadow-md w-full">
                <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">Método de Entrega</h2>
                <div className="space-y-3 sm:space-y-4">
                  <label className="flex items-start gap-3 sm:gap-4 p-3 sm:p-4 border-2 rounded-lg cursor-pointer hover:border-black transition-colors">
                    <input
                      type="radio"
                      name="delivery"
                      value="envio"
                      checked={deliveryMethod === 'envio'}
                      onChange={(e) => setDeliveryMethod(e.target.value)}
                      className="mt-1 flex-shrink-0"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1 sm:mb-2">
                        <FiTruck className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
                        <span className="font-semibold text-sm sm:text-base">Envío a domicilio</span>
                      </div>
                      <p className="text-xs sm:text-sm text-gray-600">
                        Recibí tu pedido en 3-5 días hábiles. Costo a calcular según ubicación.
                      </p>
                    </div>
                  </label>

                  <label className="flex items-start gap-3 sm:gap-4 p-3 sm:p-4 border-2 rounded-lg cursor-pointer hover:border-black transition-colors">
                    <input
                      type="radio"
                      name="delivery"
                      value="retiro"
                      checked={deliveryMethod === 'retiro'}
                      onChange={(e) => setDeliveryMethod(e.target.value)}
                      className="mt-1 flex-shrink-0"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1 sm:mb-2">
                        <FiPackage className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
                        <span className="font-semibold text-sm sm:text-base">Retiro en tienda</span>
                      </div>
                      <p className="text-xs sm:text-sm text-gray-600">
                        Retirá tu pedido en nuestro local. ¡Sin costo de envío!
                      </p>
                    </div>
                  </label>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mt-4 sm:mt-6">
                  <button
                    onClick={() => setStep(1)}
                    className="w-full sm:flex-1 bg-gray-200 text-black py-3 sm:py-4 rounded-lg font-semibold hover:bg-gray-300 transition-all text-sm sm:text-base"
                  >
                    Volver
                  </button>
                  <button
                    onClick={() => {
                      if (deliveryMethod) {
                        setStep(3);
                      } else {
                        alert('Por favor selecciona un método de entrega');
                      }
                    }}
                    className="w-full sm:flex-1 bg-black text-white py-3 sm:py-4 rounded-lg font-semibold hover:bg-gray-800 transition-all text-sm sm:text-base"
                  >
                    Continuar
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="bg-white rounded-lg p-4 sm:p-6 shadow-md w-full">
                <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">Método de Pago</h2>
                <div className="space-y-3 sm:space-y-4">
                  <label className="flex items-start gap-3 sm:gap-4 p-3 sm:p-4 border-2 rounded-lg cursor-pointer hover:border-black transition-colors">
                    <input
                      type="radio"
                      name="payment"
                      value="transferencia"
                      checked={paymentMethod === 'transferencia'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="mt-1 flex-shrink-0"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1 sm:mb-2">
                        <FiCreditCard className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
                        <span className="font-semibold text-sm sm:text-base">Transferencia Bancaria</span>
                      </div>
                      <p className="text-xs sm:text-sm text-gray-600">
                        Te enviaremos los datos bancarios por email.
                      </p>
                    </div>
                  </label>

                  <label className="flex items-start gap-3 sm:gap-4 p-3 sm:p-4 border-2 rounded-lg cursor-pointer hover:border-black transition-colors">
                    <input
                      type="radio"
                      name="payment"
                      value="efectivo"
                      checked={paymentMethod === 'efectivo'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="mt-1 flex-shrink-0"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1 sm:mb-2">
                        <span className="text-lg sm:text-xl">💵</span>
                        <span className="font-semibold text-sm sm:text-base">Efectivo</span>
                      </div>
                      <p className="text-xs sm:text-sm text-gray-600">
                        {deliveryMethod === 'retiro' 
                          ? 'Paga en efectivo al retirar en tienda.'
                          : 'Paga en efectivo al recibir (contra entrega).'}
                      </p>
                    </div>
                  </label>

                  <label className="flex items-start gap-3 sm:gap-4 p-3 sm:p-4 border-2 rounded-lg cursor-pointer hover:border-black transition-colors">
                    <input
                      type="radio"
                      name="payment"
                      value="mercadopago"
                      checked={paymentMethod === 'mercadopago'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="mt-1 flex-shrink-0"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1 sm:mb-2">
                        <FiCreditCard className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
                        <span className="font-semibold text-sm sm:text-base">MercadoPago</span>
                      </div>
                      <p className="text-xs sm:text-sm text-gray-600">
                        Paga con tarjeta o saldo de MercadoPago.
                      </p>
                    </div>
                  </label>
                </div>

                <div className="mt-6 sm:mt-8 p-3 sm:p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-semibold mb-2 sm:mb-3 text-sm sm:text-base">Resumen del Pedido</h3>
                  <div className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Subtotal ({items.length} {items.length === 1 ? 'producto' : 'productos'})</span>
                      <span className="font-semibold">${subtotal.toLocaleString('es-AR')}</span>
                    </div>
                    
                    {discount > 0 && (
                      <div className="flex justify-between text-green-600">
                        <span className="font-medium">Descuento ({appliedCoupon?.code})</span>
                        <span className="font-bold">-${discount.toLocaleString('es-AR')}</span>
                      </div>
                    )}
                    
                    <div className="flex justify-between">
                      <span className="text-gray-600">Envío</span>
                      <span>{deliveryMethod === 'retiro' ? 'Gratis' : 'A calcular'}</span>
                    </div>
                    
                    <div className="flex justify-between text-lg sm:text-xl font-bold pt-2 sm:pt-3 border-t border-gray-300">
                      <span>Total a pagar</span>
                      <span className="text-green-600">${finalTotal.toLocaleString('es-AR')}</span>
                    </div>

                    {discount > 0 && (
                      <div className="bg-green-50 border border-green-200 rounded-lg p-2 sm:p-3 mt-2 sm:mt-3">
                        <p className="text-xs sm:text-sm text-green-800 font-semibold text-center">
                          🎉 ¡Ahorrás ${discount.toLocaleString('es-AR')} con tu cupón!
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mt-4 sm:mt-6">
                  <button
                    onClick={() => setStep(2)}
                    className="w-full sm:flex-1 bg-gray-200 text-black py-3 sm:py-4 rounded-lg font-semibold hover:bg-gray-300 transition-all text-sm sm:text-base"
                  >
                    Volver
                  </button>
                  <button
                    onClick={handleSubmitOrder}
                    disabled={loading || !paymentMethod}
                    className="w-full sm:flex-1 bg-black text-white py-3 sm:py-4 rounded-lg font-semibold hover:bg-gray-800 transition-all disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm sm:text-base"
                  >
                    {loading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 sm:h-5 sm:w-5 border-2 border-white border-t-transparent"></div>
                        Procesando...
                      </>
                    ) : (
                      <>
                        <FiCheck />
                        Confirmar Pedido
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="w-full lg:col-span-1">
            <div className="bg-white rounded-lg p-4 sm:p-5 md:p-6 shadow-md lg:sticky lg:top-24 w-full">
              <h2 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4">Tu Pedido</h2>
              <div className="space-y-3 sm:space-y-4 mb-4 sm:mb-6 max-h-64 sm:max-h-80 lg:max-h-96 overflow-y-auto">
                {items.map((item, index) => (
                  <div key={`${item.id}-${item.size}-${index}`} className="flex gap-2 sm:gap-3">
                    <img
                      src={item.image || 'https://via.placeholder.com/80'}
                      alt={item.name}
                      className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-xs sm:text-sm truncate">{item.name}</p>
                      <p className="text-xs text-gray-500">Talle: {item.size}</p>
                      <p className="text-xs sm:text-sm">Cant: {item.quantity}</p>
                      <p className="font-semibold text-sm sm:text-base">${(item.price * item.quantity).toLocaleString('es-AR')}</p>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="border-t pt-3 sm:pt-4 space-y-1.5 sm:space-y-2">
                <div className="flex justify-between text-gray-600 text-xs sm:text-sm">
                  <span>Subtotal</span>
                  <span className="font-medium">${subtotal.toLocaleString('es-AR')}</span>
                </div>
                
                {discount > 0 && (
                  <div className="flex justify-between text-green-600 font-semibold text-xs sm:text-sm">
                    <span>Descuento</span>
                    <span>-${discount.toLocaleString('es-AR')}</span>
                  </div>
                )}
                
                <div className="flex justify-between text-lg sm:text-2xl font-bold pt-2 border-t">
                  <span>Total</span>
                  <span className="text-green-600">${finalTotal.toLocaleString('es-AR')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #ticket-content, #ticket-content * {
            visibility: visible;
          }
          #ticket-content {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          .print\\:hidden {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Checkout;