import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useCartStore } from '../store/useCartStore';
import { FiShoppingCart, FiCheck, FiAlertCircle, FiArrowLeft } from 'react-icons/fi';
import ProductReviews from '../components/ProductReviews';

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);

  const addItem = useCartStore(state => state.addItem);

  // Guía de talles estándar
  const sizeGuide = {
    hombre: [
      { size: 'S', chest: '86-91 cm', waist: '71-76 cm' },
      { size: 'M', chest: '96-101 cm', waist: '81-86 cm' },
      { size: 'L', chest: '106-111 cm', waist: '91-96 cm' },
      { size: 'XL', chest: '116-121 cm', waist: '101-106 cm' },
    ],
    mujer: [
      { size: 'S', bust: '81-86 cm', waist: '61-66 cm', hips: '86-91 cm' },
      { size: 'M', bust: '91-96 cm', waist: '71-76 cm', hips: '96-101 cm' },
      { size: 'L', bust: '101-106 cm', waist: '81-86 cm', hips: '106-111 cm' },
      { size: 'XL', bust: '111-116 cm', waist: '91-96 cm', hips: '116-121 cm' },
    ]
  };

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const productDoc = doc(db, 'products', id);
        const productSnapshot = await getDoc(productDoc);
        
        if (productSnapshot.exists()) {
          setProduct({ id: productSnapshot.id, ...productSnapshot.data() });
        }
      } catch (error) {
        console.error('Error al cargar producto:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (!selectedSize) {
      alert('Por favor selecciona un talle');
      return;
    }

    for (let i = 0; i < quantity; i++) {
      addItem(product, selectedSize);
    }

    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 3000);
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-16 sm:pt-20 md:pt-24 flex items-center justify-center px-4">
        <div className="animate-spin rounded-full h-12 w-12 sm:h-16 sm:w-16 border-4 border-black border-t-transparent"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen pt-16 sm:pt-20 md:pt-24 flex flex-col items-center justify-center px-4">
        <FiAlertCircle className="w-12 h-12 sm:w-16 sm:h-16 text-gray-400 mb-4" />
        <h2 className="text-xl sm:text-2xl font-bold mb-2 text-center">Producto no encontrado</h2>
        <Link to="/shop" className="text-black underline text-sm sm:text-base">Volver a la tienda</Link>
      </div>
    );
  }

  const images = product.images || [product.image];
  const availableSizes = product.sizes || ['S', 'M', 'L', 'XL'];

  return (
    <div className="min-h-screen bg-white pt-16 sm:pt-20 md:pt-24 pb-8 sm:pb-12 md:pb-16">
      <div className="container mx-auto px-3 sm:px-4">
        {/* Breadcrumb */}
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-black mb-4 sm:mb-6 md:mb-8 transition-colors text-sm sm:text-base"
        >
          <FiArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          Volver a la tienda
        </Link>

        <div className="grid md:grid-cols-2 gap-6 sm:gap-8 md:gap-12">
          {/* Images Section */}
          <div>
            {/* Main Image */}
            <div className="aspect-[3/4] bg-gray-100 rounded-lg sm:rounded-xl md:rounded-2xl overflow-hidden mb-3 sm:mb-4">
              <img
                src={images[selectedImage] || 'https://via.placeholder.com/600x800?text=Sin+Imagen'}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="grid grid-cols-4 gap-2 sm:gap-3 md:gap-4">
                {images.map((img, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`aspect-square rounded-md sm:rounded-lg overflow-hidden border-2 transition-all ${
                      selectedImage === index
                        ? 'border-black'
                        : 'border-transparent hover:border-gray-300'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${product.name} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div>
            <p className="text-xs sm:text-sm text-gray-500 uppercase tracking-widest mb-1 sm:mb-2">
              {product.category}
            </p>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4">{product.name}</h1>
            <p className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-6">
              ${product.price?.toLocaleString('es-AR')}
            </p>

            {/* Description */}
            <div className="mb-6 sm:mb-8 pb-4 sm:pb-6 md:pb-8 border-b border-gray-200">
              <p className="text-sm sm:text-base text-gray-700 leading-relaxed">
                {product.description || 'Producto de alta calidad confeccionado con los mejores materiales.'}
              </p>
            </div>

            {/* Size Selection */}
            <div className="mb-4 sm:mb-6">
              <div className="flex items-center justify-between mb-3 sm:mb-4">
                <label className="text-xs sm:text-sm font-semibold uppercase tracking-wide">
                  Seleccionar Talle
                </label>
                <button
                  onClick={() => setShowSizeGuide(!showSizeGuide)}
                  className="text-xs sm:text-sm text-gray-600 hover:text-black underline"
                >
                  Guía de talles
                </button>
              </div>

              <div className="grid grid-cols-4 gap-2 sm:gap-3">
                {availableSizes.map(size => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`py-2 sm:py-3 px-2 sm:px-4 border-2 rounded-lg font-semibold transition-all hover:scale-105 text-sm sm:text-base ${
                      selectedSize === size
                        ? 'border-black bg-black text-white'
                        : 'border-gray-300 hover:border-black'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>

              {/* Size Guide Modal */}
              {showSizeGuide && (
                <div className="mt-3 sm:mt-4 p-3 sm:p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-semibold mb-2 sm:mb-3 text-sm sm:text-base">
                    Guía de Talles - {product.category}
                  </h4>
                  <div className="overflow-x-auto -mx-3 sm:-mx-4 px-3 sm:px-4">
                    <table className="w-full text-xs sm:text-sm min-w-max">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-2 pr-2">Talle</th>
                          {product.category === 'mujer' ? (
                            <>
                              <th className="text-left py-2 px-2">Busto</th>
                              <th className="text-left py-2 px-2">Cintura</th>
                              <th className="text-left py-2 pl-2">Cadera</th>
                            </>
                          ) : (
                            <>
                              <th className="text-left py-2 px-2">Pecho</th>
                              <th className="text-left py-2 pl-2">Cintura</th>
                            </>
                          )}
                        </tr>
                      </thead>
                      <tbody>
                        {(sizeGuide[product.category] || sizeGuide.hombre).map(item => (
                          <tr key={item.size} className="border-b">
                            <td className="py-2 pr-2 font-medium">{item.size}</td>
                            {product.category === 'mujer' ? (
                              <>
                                <td className="py-2 px-2">{item.bust}</td>
                                <td className="py-2 px-2">{item.waist}</td>
                                <td className="py-2 pl-2">{item.hips}</td>
                              </>
                            ) : (
                              <>
                                <td className="py-2 px-2">{item.chest}</td>
                                <td className="py-2 pl-2">{item.waist}</td>
                              </>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            {/* Quantity */}
            <div className="mb-6 sm:mb-8">
              <label className="text-xs sm:text-sm font-semibold uppercase tracking-wide mb-3 sm:mb-4 block">
                Cantidad
              </label>
              <div className="flex items-center gap-3 sm:gap-4">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-10 h-10 sm:w-12 sm:h-12 border-2 border-gray-300 rounded-lg hover:border-black transition-colors text-lg sm:text-xl"
                >
                  -
                </button>
                <span className="text-lg sm:text-xl font-semibold w-10 sm:w-12 text-center">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-10 h-10 sm:w-12 sm:h-12 border-2 border-gray-300 rounded-lg hover:border-black transition-colors text-lg sm:text-xl"
                >
                  +
                </button>
              </div>
            </div>

            {/* Stock Info */}
            {product.stock === 0 ? (
              <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-700 font-medium text-sm sm:text-base">Producto agotado</p>
              </div>
            ) : product.stock < 5 && (
              <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-yellow-700 font-medium text-sm sm:text-base">
                  ¡Solo quedan {product.stock} unidades disponibles!
                </p>
              </div>
            )}

            {/* Add to Cart Button */}
            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0 || !selectedSize}
              className={`w-full py-3 sm:py-4 rounded-lg font-semibold text-base sm:text-lg flex items-center justify-center gap-2 sm:gap-3 transition-all transform hover:scale-105 ${
                addedToCart
                  ? 'bg-green-500 text-white'
                  : product.stock === 0 || !selectedSize
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-black text-white hover:bg-gray-800'
              }`}
            >
              {addedToCart ? (
                <>
                  <FiCheck className="w-5 h-5 sm:w-6 sm:h-6" />
                  ¡Agregado al carrito!
                </>
              ) : (
                <>
                  <FiShoppingCart className="w-5 h-5 sm:w-6 sm:h-6" />
                  Agregar al carrito
                </>
              )}
            </button>

            {/* Additional Info */}
            <div className="mt-6 sm:mt-8 space-y-3 sm:space-y-4 text-xs sm:text-sm">
              <div className="flex items-start gap-2 sm:gap-3">
                <FiCheck className="w-4 h-4 sm:w-5 sm:h-5 text-green-500 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-semibold">Envíos a todo el país</p>
                  <p className="text-gray-600">Recibí tu pedido en 3-5 días hábiles</p>
                </div>
              </div>
              <div className="flex items-start gap-2 sm:gap-3">
                <FiCheck className="w-4 h-4 sm:w-5 sm:h-5 text-green-500 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-semibold">Retiro en tienda</p>
                  <p className="text-gray-600">Disponible en nuestro local</p>
                </div>
              </div>
              <div className="flex items-start gap-2 sm:gap-3">
                <FiCheck className="w-4 h-4 sm:w-5 sm:h-5 text-green-500 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-semibold">Cambios y devoluciones</p>
                  <p className="text-gray-600">Hasta 30 días después de la compra</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Product Reviews Section */}
        <div className="mt-8 sm:mt-12 md:mt-16">
          <ProductReviews productId={id} productName={product.name} />
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;