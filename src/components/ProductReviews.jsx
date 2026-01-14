import { useState, useEffect } from 'react';
import { FiStar, FiThumbsUp, FiTrash2 } from 'react-icons/fi';
import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  doc,
  updateDoc,
  deleteDoc,
  increment,
  Timestamp
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuthStore } from '../store/useAuthStore';
import { useToastStore } from './Toast';

const ProductReviews = ({ productId, productName }) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [hoverRating, setHoverRating] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const { user } = useAuthStore();
  const addToast = useToastStore(state => state.addToast);

  useEffect(() => {
    fetchReviews();
  }, [productId]);

  // Pre-llenar datos si el usuario está logueado
  useEffect(() => {
    if (user) {
      setUserName(user.displayName || '');
      setUserEmail(user.email || '');
    }
  }, [user]);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      
      try {
        const q = query(
          collection(db, 'reviews'),
          where('productId', '==', productId),
          orderBy('createdAt', 'desc')
        );
        const querySnapshot = await getDocs(q);
        const reviewsData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setReviews(reviewsData);
      } catch (indexError) {
        console.log('Usando consulta simple sin índice compuesto');
        const q = query(
          collection(db, 'reviews'),
          where('productId', '==', productId)
        );
        const querySnapshot = await getDocs(q);
        const reviewsData = querySnapshot.docs
          .map(doc => ({
            id: doc.id,
            ...doc.data()
          }))
          .sort((a, b) => {
            const dateA = a.createdAt?.toMillis?.() || 0;
            const dateB = b.createdAt?.toMillis?.() || 0;
            return dateB - dateA;
          });
        setReviews(reviewsData);
      }
    } catch (error) {
      console.error('Error al cargar reseñas:', error);
      addToast({ type: 'error', message: 'Error al cargar las reseñas' });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();

    // Validaciones
    if (!userName.trim()) {
      addToast({ type: 'warning', message: 'Por favor ingresa tu nombre' });
      return;
    }

    if (!userEmail.trim() || !isValidEmail(userEmail)) {
      addToast({ type: 'warning', message: 'Por favor ingresa un email válido' });
      return;
    }

    if (comment.trim().length < 10) {
      addToast({ type: 'warning', message: 'La reseña debe tener al menos 10 caracteres' });
      return;
    }

    setSubmitting(true);

    try {
      const reviewData = {
        productId,
        productName,
        userId: user?.uid || `guest_${Date.now()}`, // ID único para invitados
        userEmail: userEmail.trim(),
        userName: userName.trim(),
        rating,
        comment: comment.trim(),
        helpful: 0,
        verified: false,
        isGuest: !user, // Marcar si es invitado
        createdAt: Timestamp.now()
      };

      await addDoc(collection(db, 'reviews'), reviewData);

      addToast({ type: 'success', message: '¡Gracias por tu reseña!' });
      
      // Resetear formulario
      setComment('');
      setRating(5);
      if (!user) {
        setUserName('');
        setUserEmail('');
      }
      setShowReviewForm(false);
      
      // Recargar reseñas
      setTimeout(() => {
        fetchReviews();
      }, 500);
      
    } catch (error) {
      console.error('Error al enviar reseña:', error);
      addToast({ type: 'error', message: 'Error al enviar la reseña. Por favor intenta nuevamente.' });
    } finally {
      setSubmitting(false);
    }
  };

  // Función para validar email
  const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleHelpful = async (reviewId) => {
    try {
      const reviewRef = doc(db, 'reviews', reviewId);
      await updateDoc(reviewRef, {
        helpful: increment(1)
      });
      
      setReviews(reviews.map(review => 
        review.id === reviewId 
          ? { ...review, helpful: (review.helpful || 0) + 1 }
          : review
      ));
      
      addToast({ type: 'success', message: 'Gracias por tu feedback' });
    } catch (error) {
      console.error('Error al marcar como útil:', error);
      addToast({ type: 'error', message: 'Error al procesar tu voto' });
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('¿Estás seguro de eliminar esta reseña?')) return;

    try {
      await deleteDoc(doc(db, 'reviews', reviewId));
      addToast({ type: 'success', message: 'Reseña eliminada' });
      setReviews(reviews.filter(review => review.id !== reviewId));
    } catch (error) {
      console.error('Error al eliminar reseña:', error);
      addToast({ type: 'error', message: 'Error al eliminar la reseña' });
    }
  };

  // Calcular promedio de calificaciones
  const averageRating = reviews.length > 0
    ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)
    : 0;

  // Distribución de estrellas
  const ratingDistribution = [5, 4, 3, 2, 1].map(star => ({
    star,
    count: reviews.filter(r => r.rating === star).length,
    percentage: reviews.length > 0 
      ? (reviews.filter(r => r.rating === star).length / reviews.length) * 100 
      : 0
  }));

  const StarRating = ({ rating: currentRating, size = 'md', interactive = false }) => {
    const sizes = {
      sm: 'w-4 h-4',
      md: 'w-5 h-5',
      lg: 'w-6 h-6'
    };

    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => interactive && setRating(star)}
            onMouseEnter={() => interactive && setHoverRating(star)}
            onMouseLeave={() => interactive && setHoverRating(0)}
            disabled={!interactive}
            className={`${interactive ? 'cursor-pointer hover:scale-110' : 'cursor-default'} transition-all`}
          >
            <FiStar
              className={`${sizes[size]} ${
                (interactive ? (hoverRating || currentRating) : currentRating) >= star
                  ? 'fill-yellow-400 text-yellow-400'
                  : 'text-gray-300'
              }`}
            />
          </button>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-8">
      {/* Header con resumen */}
      <div className="bg-white rounded-2xl shadow-lg p-8">
        <h2 className="text-3xl font-bold mb-6">Reseñas de Clientes</h2>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Calificación promedio */}
          <div className="text-center">
            <div className="text-6xl font-black mb-2">{averageRating}</div>
            <StarRating rating={parseFloat(averageRating)} size="lg" />
            <p className="text-gray-600 mt-2">{reviews.length} reseña{reviews.length !== 1 ? 's' : ''}</p>
          </div>

          {/* Distribución de estrellas */}
          <div className="md:col-span-2 space-y-2">
            {ratingDistribution.map(({ star, count, percentage }) => (
              <div key={star} className="flex items-center gap-3">
                <div className="flex items-center gap-1 w-16">
                  <span className="font-semibold">{star}</span>
                  <FiStar className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                </div>
                <div className="flex-1 bg-gray-200 rounded-full h-3 overflow-hidden">
                  <div
                    className="bg-yellow-400 h-full transition-all duration-500"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <span className="text-sm text-gray-600 w-12 text-right">{count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Botón para escribir reseña - SIEMPRE VISIBLE */}
        {!showReviewForm && (
          <button
            onClick={() => setShowReviewForm(true)}
            className="mt-6 w-full bg-black text-white py-3 rounded-lg font-semibold hover:bg-gray-800 transition-all transform hover:scale-105"
          >
            Escribir una reseña
          </button>
        )}
      </div>

      {/* Formulario de reseña - ACTUALIZADO */}
      {showReviewForm && (
        <div className="bg-white rounded-2xl shadow-lg p-8 animate-scale-in">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold">Deja tu reseña</h3>
            <button
              onClick={() => {
                setShowReviewForm(false);
                setComment('');
                setRating(5);
                if (!user) {
                  setUserName('');
                  setUserEmail('');
                }
              }}
              className="text-gray-500 hover:text-black transition-colors"
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleSubmitReview} className="space-y-6">
            {/* Campos de información personal */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold mb-2">Tu nombre *</label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-black focus:ring-2 focus:ring-black/20 transition-all"
                  placeholder="Ej: Juan Pérez"
                  required
                  disabled={!!user} // Deshabilitar si está logueado
                />
              </div>

              <div>
                <label className="block text-sm font-bold mb-2">Tu email *</label>
                <input
                  type="email"
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-black focus:ring-2 focus:ring-black/20 transition-all"
                  placeholder="tu@email.com"
                  required
                  disabled={!!user} // Deshabilitar si está logueado
                />
                <p className="text-xs text-gray-500 mt-1">No compartiremos tu email</p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold mb-3">Tu calificación *</label>
              <div className="flex items-center gap-4">
                <StarRating rating={rating} size="lg" interactive={true} />
                <span className="text-lg font-semibold text-gray-700">
                  {rating === 5 ? '¡Excelente!' :
                   rating === 4 ? 'Muy bueno' :
                   rating === 3 ? 'Bueno' :
                   rating === 2 ? 'Regular' : 'Malo'}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold mb-2">Tu reseña *</label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows="5"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-black focus:ring-2 focus:ring-black/20 transition-all resize-none"
                placeholder="Comparte tu experiencia con este producto..."
                required
                minLength={10}
              />
              <div className="flex justify-between items-center mt-1">
                <p className="text-sm text-gray-500">
                  {comment.length}/10 caracteres mínimos
                </p>
                {comment.length >= 10 && (
                  <span className="text-sm text-green-600 font-semibold">✓ Listo para publicar</span>
                )}
              </div>
            </div>

            {/* Mensaje informativo */}
            {!user && (
              <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4">
                <p className="text-sm text-blue-800">
                  💡 <strong>Tip:</strong> Tu reseña será pública y ayudará a otros clientes. 
                  Si tienes una cuenta, <a href="/login" className="underline font-semibold">inicia sesión</a> para gestionar tus reseñas.
                </p>
              </div>
            )}

            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => {
                  setShowReviewForm(false);
                  setComment('');
                  setRating(5);
                  if (!user) {
                    setUserName('');
                    setUserEmail('');
                  }
                }}
                className="flex-1 bg-gray-100 text-black px-6 py-3 rounded-lg font-semibold hover:bg-gray-200 transition-all"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={submitting || comment.trim().length < 10 || !userName.trim() || !userEmail.trim()}
                className="flex-1 bg-black text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-800 transition-all disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                    Enviando...
                  </>
                ) : (
                  'Publicar Reseña'
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Lista de reseñas */}
      <div className="space-y-4">
        {loading ? (
          <div className="bg-white rounded-2xl shadow-lg p-10 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-black border-t-transparent mx-auto mb-4"></div>
            <p className="text-gray-600">Cargando reseñas...</p>
          </div>
        ) : reviews.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <div className="text-6xl mb-4">💭</div>
            <h3 className="text-2xl font-bold mb-2">Aún no hay reseñas</h3>
            <p className="text-gray-600 mb-6">¡Sé el primero en compartir tu opinión sobre este producto!</p>
            {!showReviewForm && (
              <button
                onClick={() => setShowReviewForm(true)}
                className="bg-black text-white px-8 py-3 rounded-lg font-semibold hover:bg-gray-800 transition-all inline-flex items-center gap-2"
              >
                <FiStar />
                Escribir la primera reseña
              </button>
            )}
          </div>
        ) : (
          reviews.map((review) => (
            <div key={review.id} className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-4 flex-1">
                  {/* Avatar */}
                  <div className="w-12 h-12 bg-gradient-to-br from-black to-gray-700 rounded-full flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                    {review.userName?.charAt(0)?.toUpperCase() || '?'}
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1 flex-wrap">
                      <h4 className="font-bold">{review.userName || 'Usuario Anónimo'}</h4>
                      {review.verified && (
                        <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full font-bold">
                          ✓ Compra Verificada
                        </span>
                      )}
                      {review.isGuest && (
                        <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full font-bold">
                          Invitado
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 flex-wrap">
                      <StarRating rating={review.rating} size="sm" />
                      <span className="text-sm text-gray-500">
                        {review.createdAt?.toDate ? 
                          review.createdAt.toDate().toLocaleDateString('es-AR', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })
                          : 'Fecha no disponible'
                        }
                      </span>
                    </div>
                  </div>
                </div>

                {/* Solo mostrar eliminar si es el autor logueado */}
                {user && user.uid === review.userId && !review.isGuest && (
                  <button
                    onClick={() => handleDeleteReview(review.id)}
                    className="text-red-500 hover:text-red-700 p-2 transition-colors"
                    title="Eliminar mi reseña"
                  >
                    <FiTrash2 className="w-5 h-5" />
                  </button>
                )}
              </div>

              <p className="text-gray-700 leading-relaxed mb-4 whitespace-pre-wrap">{review.comment}</p>

              {/* Botón de útil */}
              <button
                onClick={() => handleHelpful(review.id)}
                className="flex items-center gap-2 text-sm text-gray-600 hover:text-black transition-colors group"
              >
                <FiThumbsUp className="w-4 h-4 group-hover:scale-110 transition-transform" />
                <span>Útil ({review.helpful || 0})</span>
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ProductReviews;