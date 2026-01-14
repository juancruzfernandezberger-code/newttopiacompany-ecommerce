import { useState, useEffect } from 'react';
import { collection, getDocs, updateDoc, deleteDoc, doc, query, orderBy } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { FiStar, FiTrash2, FiCheck, FiX, FiFilter } from 'react-icons/fi';

const AdminReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterRating, setFilterRating] = useState('all');
  const [filterVerified, setFilterVerified] = useState('all');

  useEffect(() => {
    fetchReviews();
  }, []);
const fetchReviews = async () => {
  try {
    setLoading(true);
    
    // Intentar con orderBy, si falla usar consulta simple
    try {
      const q = query(collection(db, 'reviews'), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      const reviewsData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setReviews(reviewsData);
    } catch (indexError) {
      // Si falla por falta de índice, obtener todas y ordenar manualmente
      console.log('Usando consulta simple sin orderBy');
      const querySnapshot = await getDocs(collection(db, 'reviews'));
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
  } finally {
    setLoading(false);
  }
};

  const handleToggleVerified = async (reviewId, currentStatus) => {
    try {
      await updateDoc(doc(db, 'reviews', reviewId), {
        verified: !currentStatus
      });
      fetchReviews();
    } catch (error) {
      console.error('Error al actualizar verificación:', error);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('¿Estás seguro de eliminar esta reseña?')) return;

    try {
      await deleteDoc(doc(db, 'reviews', reviewId));
      fetchReviews();
    } catch (error) {
      console.error('Error al eliminar reseña:', error);
    }
  };

  const filteredReviews = reviews.filter(review => {
    if (filterRating !== 'all' && review.rating !== parseInt(filterRating)) return false;
    if (filterVerified === 'verified' && !review.verified) return false;
    if (filterVerified === 'unverified' && review.verified) return false;
    return true;
  });

  const averageRating = reviews.length > 0
    ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)
    : 0;

  const StarDisplay = ({ rating }) => (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <FiStar
          key={star}
          className={`w-4 h-4 ${
            rating >= star ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
          }`}
        />
      ))}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold mb-2">Gestión de Reseñas</h2>
          <p className="text-gray-600">
            {reviews.length} reseñas totales • Promedio: {averageRating} ⭐
          </p>
        </div>
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-xl shadow-md p-4 flex flex-wrap gap-4">
        <div className="flex items-center gap-2">
          <FiFilter className="text-gray-600" />
          <span className="font-semibold">Filtros:</span>
        </div>

        <select
          value={filterRating}
          onChange={(e) => setFilterRating(e.target.value)}
          className="px-4 py-2 border-2 border-gray-200 rounded-lg"
        >
          <option value="all">Todas las calificaciones</option>
          <option value="5">⭐⭐⭐⭐⭐ (5 estrellas)</option>
          <option value="4">⭐⭐⭐⭐ (4 estrellas)</option>
          <option value="3">⭐⭐⭐ (3 estrellas)</option>
          <option value="2">⭐⭐ (2 estrellas)</option>
          <option value="1">⭐ (1 estrella)</option>
        </select>

        <select
          value={filterVerified}
          onChange={(e) => setFilterVerified(e.target.value)}
          className="px-4 py-2 border-2 border-gray-200 rounded-lg"
        >
          <option value="all">Todas</option>
          <option value="verified">Verificadas</option>
          <option value="unverified">No verificadas</option>
        </select>

        <div className="ml-auto text-sm text-gray-600">
          Mostrando {filteredReviews.length} de {reviews.length} reseñas
        </div>
      </div>

      {/* Estadísticas rápidas */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-md p-4 text-center">
          <div className="text-3xl font-bold text-green-600">
            {reviews.filter(r => r.verified).length}
          </div>
          <div className="text-sm text-gray-600">Verificadas</div>
        </div>
        <div className="bg-white rounded-xl shadow-md p-4 text-center">
          <div className="text-3xl font-bold text-yellow-600">
            {reviews.filter(r => !r.verified).length}
          </div>
          <div className="text-sm text-gray-600">Sin Verificar</div>
        </div>
        <div className="bg-white rounded-xl shadow-md p-4 text-center">
          <div className="text-3xl font-bold text-blue-600">
            {reviews.filter(r => r.rating >= 4).length}
          </div>
          <div className="text-sm text-gray-600">4-5 Estrellas</div>
        </div>
        <div className="bg-white rounded-xl shadow-md p-4 text-center">
          <div className="text-3xl font-bold text-red-600">
            {reviews.filter(r => r.rating <= 2).length}
          </div>
          <div className="text-sm text-gray-600">1-2 Estrellas</div>
        </div>
      </div>

      {/* Tabla de reseñas */}
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        {loading ? (
          <div className="p-10 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-black border-t-transparent mx-auto"></div>
          </div>
        ) : filteredReviews.length === 0 ? (
          <div className="p-10 text-center text-gray-500">
            No hay reseñas que coincidan con los filtros
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left py-4 px-6 font-semibold">Producto</th>
                  <th className="text-left py-4 px-6 font-semibold">Usuario</th>
                  <th className="text-left py-4 px-6 font-semibold">Calificación</th>
                  <th className="text-left py-4 px-6 font-semibold">Comentario</th>
                  <th className="text-left py-4 px-6 font-semibold">Fecha</th>
                  <th className="text-left py-4 px-6 font-semibold">Útil</th>
                  <th className="text-left py-4 px-6 font-semibold">Estado</th>
                  <th className="text-left py-4 px-6 font-semibold">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredReviews.map((review) => (
                  <tr key={review.id} className="border-b hover:bg-gray-50">
                    <td className="py-4 px-6 max-w-xs">
                      <div className="font-medium truncate">{review.productName}</div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="font-medium">{review.userName}</div>
                      <div className="text-xs text-gray-500">{review.userEmail}</div>
                    </td>
                    <td className="py-4 px-6">
                      <StarDisplay rating={review.rating} />
                    </td>
                    <td className="py-4 px-6 max-w-md">
                      <p className="text-sm line-clamp-2">{review.comment}</p>
                    </td>
                    <td className="py-4 px-6 text-sm">
                      {review.createdAt?.toDate?.().toLocaleDateString('es-AR')}
                    </td>
                    <td className="py-4 px-6 text-center">
                      <span className="text-sm font-semibold">{review.helpful || 0}</span>
                    </td>
                    <td className="py-4 px-6">
                      <button
                        onClick={() => handleToggleVerified(review.id, review.verified)}
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          review.verified
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {review.verified ? '✓ Verificada' : 'Sin Verificar'}
                      </button>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleToggleVerified(review.id, review.verified)}
                          className="text-blue-600 hover:text-blue-800 p-2"
                          title={review.verified ? 'Quitar verificación' : 'Verificar'}
                        >
                          {review.verified ? <FiX className="w-5 h-5" /> : <FiCheck className="w-5 h-5" />}
                        </button>
                        <button
                          onClick={() => handleDeleteReview(review.id)}
                          className="text-red-600 hover:text-red-800 p-2"
                          title="Eliminar"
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
        )}
      </div>
    </div>
  );
};

export default AdminReviews;