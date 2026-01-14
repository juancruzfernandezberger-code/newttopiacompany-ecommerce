import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc, serverTimestamp, collection, addDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { FiUser, FiMail, FiLock, FiEye, FiEyeOff, FiGift } from 'react-icons/fi';
import { useToastStore } from '../components/Toast';
import emailjs from '@emailjs/browser';

const Register = () => {
  const navigate = useNavigate();
  const addToast = useToastStore(state => state.addToast);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    newsletterSubscribed: true
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'El nombre es requerido';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'El nombre debe tener al menos 2 caracteres';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'El email es requerido';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Email inválido';
    }

    if (!formData.password) {
      newErrors.password = 'La contraseña es requerida';
    } else if (formData.password.length < 6) {
      newErrors.password = 'La contraseña debe tener al menos 6 caracteres';
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Las contraseñas no coinciden';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ✅ NUEVA FUNCIÓN: Suscribir al newsletter y enviar email
  const subscribeToNewsletter = async (email, name) => {
    try {
      // Guardar en colección newsletter
      await addDoc(collection(db, 'newsletter'), {
        email: email.toLowerCase(),
        name: name,
        subscribedAt: serverTimestamp(),
        active: true,
        source: 'registro' // Para saber de dónde vino la suscripción
      });

      // Enviar email de bienvenida
      await sendWelcomeEmail(email, name);
      
      console.log('Usuario suscrito al newsletter y email enviado');
    } catch (error) {
      console.error('Error al suscribir al newsletter:', error);
      // No bloqueamos el registro si falla el newsletter
    }
  };

  // ✅ NUEVA FUNCIÓN: Enviar email de bienvenida
  const sendWelcomeEmail = async (userEmail, userName) => {
    try {
      const templateParams = {
        to_email: userEmail,
        to_name: userName,
        from_name: 'Newttopia',
        subject: '¡Bienvenido a Newttopia! 🎉',
        message: `¡Hola ${userName}! 

Bienvenido a Newttopia, tu tienda de moda minimalista. 

Gracias por unirte a nuestra comunidad. Como bienvenida, hemos creado un cupón especial del 15% de descuento para tu primera compra.

Serás el primero en enterarte de:
✓ Nuevas colecciones
✓ Ofertas exclusivas
✓ Descuentos especiales
✓ Eventos y lanzamientos

¡Empezá a explorar nuestra colección!

Saludos,
El equipo de Newttopia`
      };

      // IMPORTANTE: Reemplaza con tus credenciales de EmailJS
      // Obtén gratis en https://www.emailjs.com/
      await emailjs.send(
        'YOUR_SERVICE_ID',      // Reemplazar con tu Service ID
        'YOUR_TEMPLATE_ID',     // Reemplazar con tu Template ID
        templateParams,
        'YOUR_PUBLIC_KEY'       // Reemplazar con tu Public Key
      );

      console.log('Email de bienvenida enviado exitosamente');
    } catch (error) {
      console.error('Error al enviar email de bienvenida:', error);
      // No bloqueamos el registro si falla el email
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);

    try {
      // Crear usuario en Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        formData.email,
        formData.password
      );

      const user = userCredential.user;

      // Actualizar perfil con nombre
      await updateProfile(user, {
        displayName: formData.name
      });

      // Crear documento en Firestore
      await setDoc(doc(db, 'customers', user.uid), {
        name: formData.name,
        email: formData.email,
        newsletterSubscribed: formData.newsletterSubscribed,
        welcomeCouponUsed: false,
        totalPurchases: 0,
        totalSpent: 0,
        createdAt: serverTimestamp()
      });

      // ✅ NUEVO: Si se suscribió al newsletter, guardar en colección y enviar email
      if (formData.newsletterSubscribed) {
        await subscribeToNewsletter(formData.email, formData.name);
        await createWelcomeCoupon(user.uid);
      }

      addToast({ 
        type: 'success', 
        message: '¡Cuenta creada exitosamente! 🎉' 
      });

      // Redirigir a página de bienvenida
      navigate('/welcome');
      
    } catch (error) {
      console.error('Error al registrar:', error);
      
      let errorMessage = 'Error al crear la cuenta';
      
      if (error.code === 'auth/email-already-in-use') {
        errorMessage = 'Este email ya está registrado';
      } else if (error.code === 'auth/weak-password') {
        errorMessage = 'La contraseña es muy débil';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Email inválido';
      }
      
      addToast({ type: 'error', message: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  const createWelcomeCoupon = async (userId) => {
    try {
      const couponCode = `BIENVENIDA${Date.now().toString().slice(-6)}`;
      const expirationDate = new Date();
      expirationDate.setDate(expirationDate.getDate() + 30);

      await setDoc(doc(db, 'coupons', couponCode), {
        code: couponCode,
        discountType: 'percentage',
        discountValue: 15,
        minPurchase: 5000,
        maxDiscount: 3000,
        validFrom: new Date(),
        validUntil: expirationDate,
        usageLimit: 1,
        usedCount: 0,
        active: true,
        categories: [],
        userId: userId,
        isWelcomeCoupon: true,
        createdAt: serverTimestamp()
      });

      console.log('Cupón de bienvenida creado:', couponCode);
    } catch (error) {
      console.error('Error al crear cupón de bienvenida:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 pt-20 sm:pt-24 pb-12 sm:pb-16 flex items-center justify-center px-4 sm:px-6">
      <div className="container mx-auto max-w-md w-full">
        {/* Header - RESPONSIVE */}
        <div className="text-center mb-6 sm:mb-8 animate-fade-in-down">
          <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-black to-gray-700 rounded-full mb-3 sm:mb-4 shadow-xl">
            <FiUser className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold mb-2">Crear Cuenta</h1>
          <p className="text-sm sm:text-base text-gray-600 px-4">
            Únete a Newttopia y recibe beneficios exclusivos
          </p>
        </div>

        {/* Beneficios - RESPONSIVE */}
        <div className="bg-gradient-to-r from-green-50 to-blue-50 border-2 border-green-200 rounded-2xl p-4 sm:p-6 mb-6 sm:mb-8 animate-fade-in-up">
          <h3 className="font-bold text-base sm:text-lg mb-3 sm:mb-4 flex items-center gap-2">
            <FiGift className="text-green-600 w-5 h-5" />
            Beneficios de registrarte
          </h3>
          <ul className="space-y-2 text-xs sm:text-sm">
            <li className="flex items-start gap-2">
              <span className="text-green-600 font-bold">✓</span>
              <span>15% de descuento en tu primera compra</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-600 font-bold">✓</span>
              <span>Email de bienvenida con tu cupón personal</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-600 font-bold">✓</span>
              <span>Acceso anticipado a nuevas colecciones</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-600 font-bold">✓</span>
              <span>Ofertas exclusivas por email</span>
            </li>
          </ul>
        </div>

        {/* Formulario - RESPONSIVE */}
        <div className="bg-white rounded-2xl shadow-2xl p-6 sm:p-8 animate-scale-in">
          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
            {/* Nombre */}
            <div>
              <label className="block text-xs sm:text-sm font-bold mb-2 text-gray-700">
                Nombre completo *
              </label>
              <div className="relative">
                <FiUser className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5" />
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={`w-full pl-10 sm:pl-12 pr-4 py-2.5 sm:py-3 border-2 rounded-xl focus:ring-2 focus:ring-black transition-all text-sm sm:text-base ${
                    errors.name ? 'border-red-500' : 'border-gray-200'
                  }`}
                  placeholder="Juan Pérez"
                />
              </div>
              {errors.name && (
                <p className="text-red-500 text-xs sm:text-sm mt-1">{errors.name}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs sm:text-sm font-bold mb-2 text-gray-700">
                Email *
              </label>
              <div className="relative">
                <FiMail className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={`w-full pl-10 sm:pl-12 pr-4 py-2.5 sm:py-3 border-2 rounded-xl focus:ring-2 focus:ring-black transition-all text-sm sm:text-base ${
                    errors.email ? 'border-red-500' : 'border-gray-200'
                  }`}
                  placeholder="tu@email.com"
                />
              </div>
              {errors.email && (
                <p className="text-red-500 text-xs sm:text-sm mt-1">{errors.email}</p>
              )}
            </div>

            {/* Contraseña */}
            <div>
              <label className="block text-xs sm:text-sm font-bold mb-2 text-gray-700">
                Contraseña *
              </label>
              <div className="relative">
                <FiLock className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className={`w-full pl-10 sm:pl-12 pr-10 sm:pr-12 py-2.5 sm:py-3 border-2 rounded-xl focus:ring-2 focus:ring-black transition-all text-sm sm:text-base ${
                    errors.password ? 'border-red-500' : 'border-gray-200'
                  }`}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 sm:right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-black"
                >
                  {showPassword ? <FiEyeOff className="w-4 h-4 sm:w-5 sm:h-5" /> : <FiEye className="w-4 h-4 sm:w-5 sm:h-5" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-red-500 text-xs sm:text-sm mt-1">{errors.password}</p>
              )}
              <p className="text-xs text-gray-500 mt-1">Mínimo 6 caracteres</p>
            </div>

            {/* Confirmar Contraseña */}
            <div>
              <label className="block text-xs sm:text-sm font-bold mb-2 text-gray-700">
                Confirmar contraseña *
              </label>
              <div className="relative">
                <FiLock className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className={`w-full pl-10 sm:pl-12 pr-10 sm:pr-12 py-2.5 sm:py-3 border-2 rounded-xl focus:ring-2 focus:ring-black transition-all text-sm sm:text-base ${
                    errors.confirmPassword ? 'border-red-500' : 'border-gray-200'
                  }`}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 sm:right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-black"
                >
                  {showConfirmPassword ? <FiEyeOff className="w-4 h-4 sm:w-5 sm:h-5" /> : <FiEye className="w-4 h-4 sm:w-5 sm:h-5" />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="text-red-500 text-xs sm:text-sm mt-1">{errors.confirmPassword}</p>
              )}
            </div>

            {/* Newsletter - MEJORADO */}
            <div className="flex items-start gap-3 p-3 sm:p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border-2 border-blue-200">
              <input
                type="checkbox"
                name="newsletterSubscribed"
                checked={formData.newsletterSubscribed}
                onChange={handleChange}
                className="w-5 h-5 mt-0.5 rounded border-gray-300 text-black focus:ring-black cursor-pointer flex-shrink-0"
              />
              <div>
                <label className="font-semibold cursor-pointer text-xs sm:text-sm block mb-1">
                  ✉️ Quiero recibir el newsletter y mi cupón de bienvenida
                </label>
                <p className="text-xs text-gray-600">
                  Recibirás un email con 15% OFF y ofertas exclusivas
                </p>
              </div>
            </div>

            {/* Submit Button - RESPONSIVE */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-black text-white py-3 sm:py-4 rounded-xl font-bold text-base sm:text-lg hover:bg-gray-800 transition-all disabled:bg-gray-400 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 sm:h-5 sm:w-5 border-2 border-white border-t-transparent"></div>
                  <span className="text-sm sm:text-base">Creando cuenta...</span>
                </>
              ) : (
                <>
                  <FiUser className="w-4 h-4 sm:w-5 sm:h-5" />
                  Crear mi cuenta
                </>
              )}
            </button>
          </form>

          {/* Login Link - RESPONSIVE */}
          <div className="mt-4 sm:mt-6 text-center text-xs sm:text-sm">
            <p className="text-gray-600">
              ¿Ya tenés cuenta?{' '}
              <Link to="/login" className="text-black font-semibold underline hover:text-gray-700">
                Iniciar sesión
              </Link>
            </p>
          </div>

          {/* Términos - RESPONSIVE */}
          <p className="text-xs text-gray-500 text-center mt-4 sm:mt-6 px-2">
            Al crear una cuenta aceptás nuestros{' '}
            <Link to="/terms" className="underline hover:text-black">Términos y Condiciones</Link>
            {' '}y{' '}
            <Link to="/privacy" className="underline hover:text-black">Política de Privacidad</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;