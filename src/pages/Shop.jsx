
import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';
import ProductCard from '../components/ProductCard';
import { FiFilter, FiX, FiChevronDown } from 'react-icons/fi';
import Breadcrumbs from '../components/Breadcrumbs';

const Shop = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  // Estados de filtros
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'todos');
  const [sortBy, setSortBy] = useState('newest');
  const [priceRange, setPriceRange] = useState({ min: 0, max: 100000 });
  const [selectedSizes, setSelectedSizes] = useState([]);

  const categories = ['todos', 'hombre', 'mujer', 'accesorios'];
  const sortOptions = [
    { value: 'newest', label: 'Más Recientes' },
    { value: 'price-asc', label: 'Precio: Menor a Mayor' },
    { value: 'price-desc', label: 'Precio: Mayor a Menor' },
    { value: 'name-asc', label: 'Nombre: A-Z' },
    { value: 'name-desc', label: 'Nombre: Z-A' }
  ];

  const availableSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Único'];

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const productsCollection = collection(db, 'products');
        const querySnapshot = await getDocs(productsCollection);
        const productsData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setProducts(productsData);
      } catch (error) {
        console.error('Error al cargar productos:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  useEffect(() => {
    let filtered = products.filter(product => product.stock > 0);

    // Filtrar por búsqueda
    const searchQuery = searchParams.get('search');
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(query) ||
        product.description?.toLowerCase().includes(query)
      );
    }

    // Filtrar por categoría
    if (selectedCategory !== 'todos') {
      filtered = filtered.filter(product =>
        product.category?.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    // Filtrar por rango de precio
    filtered = filtered.filter(product =>
      product.price >= priceRange.min && product.price <= priceRange.max
    );

    // Filtrar por talles
    if (selectedSizes.length > 0) {
      filtered = filtered.filter(product =>
        product.sizes?.some(size => selectedSizes.includes(size))
      );
    }

    // Ordenar
    switch (sortBy) {
      case 'price-asc':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'name-asc':
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'name-desc':
        filtered.sort((a, b) => b.name.localeCompare(a.name));
        break;
      default:
        break;
    }

    setFilteredProducts(filtered);
  }, [selectedCategory, products, sortBy, priceRange, selectedSizes, searchParams]);

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    if (category === 'todos') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', category);
    }
    setSearchParams(searchParams);
  };

  const handleSizeToggle = (size) => {
    setSelectedSizes(prev =>
      prev.includes(size)
        ? prev.filter(s => s !== size)
        : [...prev, size]
    );
  };

  const clearAllFilters = () => {
    setSelectedCategory('todos');
    setSortBy('newest');
    setPriceRange({ min: 0, max: 100000 });
    setSelectedSizes([]);
    setSearchParams({});
  };

  const activeFiltersCount = 
    (selectedCategory !== 'todos' ? 1 : 0) +
    (priceRange.min > 0 || priceRange.max < 100000 ? 1 : 0) +
    selectedSizes.length;

  return (
    <div className="min-h-screen bg-gray-50 pt-20 sm:pt-24 pb-12 sm:pb-16">
      <div className="container mx-auto px-4 sm:px-6">
        {/* Header - RESPONSIVE */}
        <div className="mb-6 sm:mb-8 text-center">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3 sm:mb-4">
            Nuestra Tienda
          </h1>
          <p className="text-sm sm:text-base lg:text-lg text-gray-600 px-4">
            {searchParams.get('search') 
              ? `Resultados para "${searchParams.get('search')}"`
              : 'Descubre toda nuestra colección de productos'}
          </p>
          <Breadcrumbs />
        </div>

        {/* Filters Bar - RESPONSIVE */}
        <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row gap-3 sm:gap-4 items-stretch sm:items-center justify-between">
          {/* Mobile Filter Button */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center justify-center gap-2 bg-white px-4 py-3 rounded-xl border-2 border-gray-200 hover:border-black transition-all font-semibold w-full sm:w-auto text-sm sm:text-base"
          >
            <FiFilter className="w-4 h-4 sm:w-5 sm:h-5" />
            Filtros
            {activeFiltersCount > 0 && (
              <span className="bg-black text-white text-xs px-2 py-1 rounded-full">
                {activeFiltersCount}
              </span>
            )}
          </button>

          {/* Sort Dropdown - RESPONSIVE */}
          <div className="relative w-full sm:w-auto sm:min-w-[250px]">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="appearance-none bg-white border-2 border-gray-200 rounded-xl px-4 py-3 pr-10 font-medium focus:border-black focus:ring-2 focus:ring-black/20 transition-all cursor-pointer w-full text-sm sm:text-base"
            >
              {sortOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <FiChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none w-4 h-4 sm:w-5 sm:h-5" />
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 sm:gap-8">
          {/* Sidebar Filters - RESPONSIVE */}
          <aside className={`${
            showFilters ? 'block' : 'hidden'
          } lg:block w-full lg:w-64 flex-shrink-0`}>
            <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6 lg:sticky lg:top-24 space-y-4 sm:space-y-6">
              {/* Header móvil con botón cerrar */}
              <div className="flex items-center justify-between lg:hidden mb-4">
                <h3 className="font-bold text-lg">Filtros</h3>
                <button
                  onClick={() => setShowFilters(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <FiX className="w-5 h-5" />
                </button>
              </div>

              {/* Categorías */}
              <div>
                <h3 className="font-bold text-base sm:text-lg mb-3 sm:mb-4">Categorías</h3>
                <div className="space-y-2">
                  {categories.map(category => (
                    <button
                      key={category}
                      onClick={() => handleCategoryChange(category)}
                      className={`w-full text-left px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg font-medium transition-all text-sm sm:text-base ${
                        selectedCategory === category
                          ? 'bg-black text-white'
                          : 'hover:bg-gray-100'
                      }`}
                    >
                      {category.charAt(0).toUpperCase() + category.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Talles - RESPONSIVE */}
              <div>
                <h3 className="font-bold text-base sm:text-lg mb-3 sm:mb-4">Talles</h3>
                <div className="flex flex-wrap gap-2">
                  {availableSizes.map(size => (
                    <button
                      key={size}
                      onClick={() => handleSizeToggle(size)}
                      className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg font-medium transition-all text-sm sm:text-base ${
                        selectedSizes.includes(size)
                          ? 'bg-black text-white'
                          : 'bg-gray-100 hover:bg-gray-200'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Rango de Precio - RESPONSIVE */}
              <div>
                <h3 className="font-bold text-base sm:text-lg mb-3 sm:mb-4">Rango de Precio</h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs sm:text-sm text-gray-600 mb-1 block">Mínimo</label>
                    <input
                      type="number"
                      value={priceRange.min}
                      onChange={(e) => setPriceRange(prev => ({ ...prev, min: Number(e.target.value) }))}
                      className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg focus:border-black transition-all text-sm sm:text-base"
                      placeholder="$0"
                    />
                  </div>
                  <div>
                    <label className="text-xs sm:text-sm text-gray-600 mb-1 block">Máximo</label>
                    <input
                      type="number"
                      value={priceRange.max}
                      onChange={(e) => setPriceRange(prev => ({ ...prev, max: Number(e.target.value) }))}
                      className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg focus:border-black transition-all text-sm sm:text-base"
                      placeholder="$100000"
                    />
                  </div>
                </div>
              </div>

              {/* Clear Filters - RESPONSIVE */}
              {activeFiltersCount > 0 && (
                <button
                  onClick={clearAllFilters}
                  className="w-full bg-red-50 text-red-600 px-4 py-2.5 rounded-lg font-semibold hover:bg-red-100 transition-all flex items-center justify-center gap-2 text-sm sm:text-base"
                >
                  <FiX className="w-4 h-4 sm:w-5 sm:h-5" />
                  Limpiar Filtros
                </button>
              )}
            </div>
          </aside>

          {/* Products Grid - RESPONSIVE */}
          <div className="flex-1">
            {/* Products Count */}
            <div className="mb-4 sm:mb-6 text-sm sm:text-base text-gray-600 font-medium">
              {filteredProducts.length} producto{filteredProducts.length !== 1 ? 's' : ''} encontrado{filteredProducts.length !== 1 ? 's' : ''}
            </div>

            {loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
                {[...Array(8)].map((_, index) => (
                  <div key={index} className="animate-pulse">
                    <div className="bg-gray-200 aspect-[3/4] rounded-lg mb-3 sm:mb-4" />
                    <div className="h-3 sm:h-4 bg-gray-200 rounded mb-2" />
                    <div className="h-3 sm:h-4 bg-gray-200 rounded w-2/3" />
                  </div>
                ))}
              </div>
            ) : filteredProducts.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
                {filteredProducts.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 sm:py-20 px-4">
                <div className="text-4xl sm:text-6xl mb-3 sm:mb-4">🔍</div>
                <h3 className="text-xl sm:text-2xl font-bold mb-2">No se encontraron productos</h3>
                <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6">
                  Intenta ajustar tus filtros o buscar con otros términos
                </p>
                <button
                  onClick={clearAllFilters}
                  className="bg-black text-white px-6 sm:px-8 py-2.5 sm:py-3 rounded-full font-semibold hover:bg-gray-800 transition-all text-sm sm:text-base"
                >
                  Ver todos los productos
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Shop;