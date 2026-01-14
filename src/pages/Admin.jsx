import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiStar } from 'react-icons/fi';
import { FiHome, FiSettings, FiUsers, FiTag } from 'react-icons/fi';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, query, orderBy } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuthStore } from '../store/useAuthStore';
import StatisticsCharts from '../components/admin/StatisticsCharts';
import AdminReviews from '../components/admin/AdminReviews';
import AdminCoupons from '../pages/AdminCoupons';
import AdminCustomers from '../components/admin/AdminCustomers';  

import { 
  FiPackage, 
  FiShoppingBag, 
  FiDollarSign, 
  FiTrendingUp,
  FiPlus,
  FiEdit,
  FiTrash2,
  FiCheck,
  FiX,
  FiEye,
  FiDownload,
  FiFilter
} from 'react-icons/fi';

const Admin = () => {
  const navigate = useNavigate();
  const { user, isAdmin } = useAuthStore();
  
  const [activeTab, setActiveTab] = useState('dashboard');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');

  // Form state para productos
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: '',
    category: 'hombre',
    stock: '',
    image: '',
    sizes: ['S', 'M', 'L', 'XL'],
    isNew: false
  });

  // Verificar autenticación
  useEffect(() => {
    if (!user || !isAdmin) {
      navigate('/login');
    }
  }, [user, isAdmin, navigate]);

  // Cargar datos
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Cargar productos
        const productsSnapshot = await getDocs(collection(db, 'products'));
        const productsData = productsSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setProducts(productsData);

        // Cargar pedidos
        const ordersQuery = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
        const ordersSnapshot = await getDocs(ordersQuery);
        const ordersData = ordersSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setOrders(ordersData);
      } catch (error) {
        console.error('Error al cargar datos:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user && isAdmin) {
      fetchData();
    }
  }, [user, isAdmin]);

  // Calcular estadísticas
  const stats = {
    totalOrders: orders.length,
    totalProducts: products.length,
    totalRevenue: orders.reduce((sum, order) => sum + (order.total || 0), 0),
    pendingOrders: orders.filter(order => order.status === 'pendiente').length
  };

  // Filtrar pedidos
  const filteredOrders = filterStatus === 'all' 
    ? orders 
    : orders.filter(order => order.status === filterStatus);

  // Manejar formulario de producto
  const handleProductFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setProductForm({
      ...productForm,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    
    try {
      const productData = {
        ...productForm,
        price: parseFloat(productForm.price),
        stock: parseInt(productForm.stock)
      };

      if (editingProduct) {
        await updateDoc(doc(db, 'products', editingProduct.id), productData);
        setProducts(products.map(p => 
          p.id === editingProduct.id ? { ...productData, id: p.id } : p
        ));
      } else {
        const docRef = await addDoc(collection(db, 'products'), productData);
        setProducts([...products, { ...productData, id: docRef.id }]);
      }

      setProductForm({
        name: '',
        description: '',
        price: '',
        category: 'hombre',
        stock: '',
        image: '',
        sizes: ['S', 'M', 'L', 'XL'],
        isNew: false
      });
      setEditingProduct(null);
      setShowProductModal(false);
    } catch (error) {
      console.error('Error al guardar producto:', error);
      alert('Error al guardar el producto');
    }
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      description: product.description || '',
      price: product.price.toString(),
      category: product.category,
      stock: product.stock.toString(),
      image: product.image || '',
      sizes: product.sizes || ['S', 'M', 'L', 'XL'],
      isNew: product.isNew || false
    });
    setShowProductModal(true);
  };

  const handleDeleteProduct = async (productId) => {
    if (window.confirm('¿Estás seguro de eliminar este producto?')) {
      try {
        await deleteDoc(doc(db, 'products', productId));
        setProducts(products.filter(p => p.id !== productId));
      } catch (error) {
        console.error('Error al eliminar producto:', error);
        alert('Error al eliminar el producto');
      }
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), { status: newStatus });
      setOrders(orders.map(o => 
        o.id === orderId ? { ...o, status: newStatus } : o
      ));
    } catch (error) {
      console.error('Error al actualizar estado:', error);
      alert('Error al actualizar el estado del pedido');
    }
  };

// Exportar pedidos a Excel/CSV con columnas separadas
const exportOrdersToCSV = () => {
  // Función auxiliar para escapar valores con comas y comillas
  const escapeCSV = (value) => {
    if (value === null || value === undefined) return '';
    const stringValue = String(value);
    // Si contiene comas, comillas o saltos de línea, envolver en comillas
    if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
      return `"${stringValue.replace(/"/g, '""')}"`;
    }
    return stringValue;
  };

  // Headers en columnas separadas
  const headers = [
    'ID Pedido',
    'Fecha',
    'Hora',
    'Estado',
    'Cliente',
    'Email',
    'Teléfono',
    'Dirección',
    'Ciudad',
    'Código Postal',
    'Producto 1',
    'Talle 1',
    'Cantidad 1',
    'Precio Unit. 1',
    'Producto 2',
    'Talle 2',
    'Cantidad 2',
    'Precio Unit. 2',
    'Producto 3',
    'Talle 3',
    'Cantidad 3',
    'Precio Unit. 3',
    'Total Items',
    'Método de Pago',
    'Método de Entrega',
    'Subtotal',
    'Total',
    'Notas'
  ];

  const rows = orders.map(order => {
    // Formatear fecha y hora por separado
    let orderDate = 'N/A';
    let orderTime = 'N/A';
    
    if (order.createdAt?.toDate) {
      const date = order.createdAt.toDate();
      orderDate = date.toLocaleDateString('es-AR', { 
        year: 'numeric', 
        month: '2-digit', 
        day: '2-digit'
      });
      orderTime = date.toLocaleTimeString('es-AR', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      });
    }

    // Cantidad total de items
    const totalItems = order.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;

    // Construir la fila con todos los campos separados
    const row = [
      escapeCSV(order.id.slice(0, 8).toUpperCase()),
      escapeCSV(orderDate),
      escapeCSV(orderTime),
      escapeCSV(order.status.toUpperCase()),
      escapeCSV(order.customer.name),
      escapeCSV(order.customer.email),
      escapeCSV(order.customer.phone),
      escapeCSV(order.customer.address),
      escapeCSV(order.customer.city),
      escapeCSV(order.customer.postalCode),
    ];

    // Agregar hasta 3 productos (puedes aumentar si necesitas más)
    const maxProducts = 3;
    for (let i = 0; i < maxProducts; i++) {
      if (order.items && order.items[i]) {
        const item = order.items[i];
        row.push(
          escapeCSV(item.name),
          escapeCSV(item.size),
          escapeCSV(item.quantity),
          escapeCSV(item.price)
        );
      } else {
        // Campos vacíos si no hay más productos
        row.push('', '', '', '');
      }
    }

    // Agregar totales y métodos
    row.push(
      escapeCSV(totalItems),
      escapeCSV(order.paymentMethod === 'transferencia' ? 'TRANSFERENCIA' :
                order.paymentMethod === 'efectivo' ? 'EFECTIVO' :
                order.paymentMethod === 'mercadopago' ? 'MERCADOPAGO' :
                order.paymentMethod.toUpperCase()),
      escapeCSV(order.deliveryMethod === 'envio' ? 'ENVÍO' : 'RETIRO EN TIENDA'),
      escapeCSV(order.total),
      escapeCSV(order.total),
      escapeCSV(order.customer.notes || '')
    );

    return row;
  });

  // Crear CSV con BOM UTF-8 para Excel
  const BOM = '\uFEFF';
  const csvContent = BOM + [
    headers.join(';'), // Usar punto y coma como separador
    ...rows.map(row => row.join(';'))
  ].join('\r\n'); // Usar CRLF para Windows

  // Crear blob y descargar
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  
  // Nombre de archivo con fecha y hora
  const now = new Date();
  const fileName = `pedidos_newttopia_${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}-${String(now.getMinutes()).padStart(2, '0')}.csv`;
  
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);

  // Mostrar mensaje de éxito
  alert(`✅ Archivo exportado exitosamente: ${fileName}\n\n📊 Total de pedidos: ${orders.length}`);
};
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 pt-24 pb-16">
      <div className="container mx-auto px-4">
        {/* Header con animación */}
        <div className="mb-8 animate-fade-in-down">
          <h1 className="text-5xl font-bold mb-2 gradient-text">Panel Administrativo</h1>
          <p className="text-gray-600">Gestiona tu tienda desde un solo lugar</p>
        </div>

        {/* Tabs mejorados */}
        <div className="flex flex-wrap gap-2 mb-8 border-b border-gray-200 animate-fade-in-up animation-delay-200">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: FiTrendingUp },
            { id: 'products', label: 'Productos', icon: FiPackage },
            { id: 'orders', label: 'Pedidos', icon: FiShoppingBag },
            { id: 'coupons', label: 'Cupones', icon: FiTag },
            { id: 'reviews', label: 'Reseñas', icon: FiStar },
            { id: 'customers', label: 'Clientes', icon: FiUsers }



          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-3 font-medium transition-all flex items-center gap-2 rounded-t-lg ${
                activeTab === tab.id
                  ? 'bg-white border-b-2 border-black text-black shadow-lg transform -translate-y-1'
                  : 'text-gray-600 hover:text-black hover:bg-white/50'
              }`}
            >
              <tab.icon className="w-5 h-5" />
              {tab.label}
            </button>
          ))}
        </div>
        
        {activeTab === 'customers' && <AdminCustomers />}

        {activeTab === 'coupons' && <AdminCoupons />},

        {activeTab === 'reviews' && <AdminReviews />}

        {/* Dashboard Tab */}

        {activeTab === 'dashboard' && (
          <div className="space-y-8 animate-fade-in-up animation-delay-400">
            {/* Stats Cards mejorados */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard
                icon={FiShoppingBag}
                title="Total Pedidos"
                value={stats.totalOrders}
                color="blue"
                trend="+12%"
              />
              <StatCard
                icon={FiDollarSign}
                title="Ingresos Totales"
                value={`$${stats.totalRevenue.toLocaleString('es-AR')}`}
                color="green"
                trend="+25%"
              />
              <StatCard
                icon={FiPackage}
                title="Productos"
                value={stats.totalProducts}
                color="purple"
                trend="+5"
              />
              <StatCard
                icon={FiTrendingUp}
                title="Pedidos Pendientes"
                value={stats.pendingOrders}
                color="orange"
                alert={stats.pendingOrders > 5}
              />
            </div>

            {/* Estadísticas Avanzadas */}
            <StatisticsCharts orders={orders} products={products} />
          </div>
        )}

        {/* Products Tab */}
        {activeTab === 'products' && (
          <div className="animate-fade-in-up animation-delay-400">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
              <div>
                <h2 className="text-3xl font-bold mb-1">Gestión de Productos</h2>
                <p className="text-gray-600">{products.length} productos en total</p>
              </div>
              <button
                onClick={() => {
                  setEditingProduct(null);
                  setProductForm({
                    name: '',
                    description: '',
                    price: '',
                    category: 'hombre',
                    stock: '',
                    image: '',
                    sizes: ['S', 'M', 'L', 'XL'],
                    isNew: false
                  });
                  setShowProductModal(true);
                }}
                className="bg-black text-white px-6 py-3 rounded-xl font-semibold hover:bg-gray-800 transition-all flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                <FiPlus />
                Agregar Producto
              </button>
            </div>

            {/* Products Grid mejorado */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((product, index) => (
                <div 
                  key={product.id} 
                  className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 animate-fade-in-up"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="relative aspect-[3/4] bg-gray-100 image-zoom-container">
                    <img
                      src={product.image || 'https://via.placeholder.com/400x500?text=Sin+Imagen'}
                      alt={product.name}
                      className="w-full h-full object-cover image-zoom"
                    />
                    {product.isNew && (
                      <span className="absolute top-3 left-3 bg-black text-white text-xs px-3 py-1 rounded-full font-bold animate-pulse">
                        NUEVO
                      </span>
                    )}
                    {product.stock === 0 && (
                      <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                        <span className="text-white font-bold text-lg">AGOTADO</span>
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">{product.category}</p>
                        <h3 className="font-bold text-lg mb-1 line-clamp-1">{product.name}</h3>
                        <p className="text-2xl font-bold">${product.price.toLocaleString('es-AR')}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mb-4">
                      <p className={`text-sm font-medium ${product.stock < 5 ? 'text-red-500' : 'text-gray-600'}`}>
                        Stock: {product.stock} unidades
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEditProduct(product)}
                        className="flex-1 bg-gray-100 text-black px-4 py-2.5 rounded-xl hover:bg-gray-200 transition-all flex items-center justify-center gap-2 font-medium"
                      >
                        <FiEdit className="w-4 h-4" />
                        Editar
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(product.id)}
                        className="flex-1 bg-red-50 text-red-600 px-4 py-2.5 rounded-xl hover:bg-red-100 transition-all flex items-center justify-center gap-2 font-medium"
                      >
                        <FiTrash2 className="w-4 h-4" />
                        Eliminar
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <div className="animate-fade-in-up animation-delay-400">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
              <div>
                <h2 className="text-3xl font-bold mb-1">Gestión de Pedidos</h2>
                <p className="text-gray-600">{filteredOrders.length} de {orders.length} pedidos</p>
              </div>
              <div className="flex gap-3">
                {/* Filtro de estado */}
                <div className="relative">
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="appearance-none bg-white border-2 border-gray-200 rounded-xl px-4 py-2.5 pr-10 font-medium focus:border-black focus:ring-2 focus:ring-black/20 transition-all cursor-pointer"
                  >
                    <option value="all">Todos los estados</option>
                    <option value="pendiente">Pendientes</option>
                    <option value="pagado">Pagados</option>
                    <option value="en proceso">En Proceso</option>
                    <option value="entregado">Entregados</option>
                    <option value="cancelado">Cancelados</option>
                  </select>
                  <FiFilter className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
                </div>
                
                <button
                  onClick={exportOrdersToCSV}
                  className="bg-black text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-gray-800 transition-all flex items-center gap-2 shadow-lg hover:shadow-xl"
                >
                  <FiDownload />
                  Exportar CSV
                </button>
              </div>
            </div>
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gradient-to-r from-black to-gray-800 text-white">
                    <tr>
                      <th className="text-left py-4 px-6 font-semibold">ID</th>
                      <th className="text-left py-4 px-6 font-semibold">Cliente</th>
                      <th className="text-left py-4 px-6 font-semibold">Email</th>
                      <th className="text-left py-4 px-6 font-semibold">Teléfono</th>
                      <th className="text-left py-4 px-6 font-semibold">Total</th>
                      <th className="text-left py-4 px-6 font-semibold">Pago</th>
                      <th className="text-left py-4 px-6 font-semibold">Entrega</th>
                      <th className="text-left py-4 px-6 font-semibold">Estado</th>
                      <th className="text-left py-4 px-6 font-semibold">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map((order, index) => (
                      <tr 
                        key={order.id} 
                        className="border-b hover:bg-gray-50 transition-colors animate-fade-in-up"
                        style={{ animationDelay: `${index * 30}ms` }}
                      >
                        <td className="py-4 px-6 font-mono text-sm font-bold">
                          #{order.id.slice(0, 8).toUpperCase()}
                        </td>
                        <td className="py-4 px-6 font-medium">{order.customer.name}</td>
                        <td className="py-4 px-6 text-sm text-gray-600">{order.customer.email}</td>
                        <td className="py-4 px-6 text-sm text-gray-600">{order.customer.phone}</td>
                        <td className="py-4 px-6 font-bold text-green-600">
                          ${order.total.toLocaleString('es-AR')}
                        </td>
                        <td className="py-4 px-6">
                          <span className="text-sm capitalize bg-gray-100 px-3 py-1 rounded-full">
                            {order.paymentMethod}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <span className="text-sm capitalize bg-blue-50 text-blue-700 px-3 py-1 rounded-full">
                            {order.deliveryMethod === 'envio' ? 'Envío' : 'Retiro'}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <select
                            value={order.status}
                            onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                            className={`px-3 py-1.5 rounded-full text-xs font-bold border-0 cursor-pointer transition-all ${
                              order.status === 'pendiente' ? 'bg-yellow-100 text-yellow-800' :
                              order.status === 'pagado' ? 'bg-blue-100 text-blue-800' :
                              order.status === 'en proceso' ? 'bg-purple-100 text-purple-800' :
                              order.status === 'entregado' ? 'bg-green-100 text-green-800' :
                              'bg-red-100 text-red-800'
                            }`}
                          >
                            <option value="pendiente">Pendiente</option>
                            <option value="pagado">Pagado</option>
                            <option value="en proceso">En Proceso</option>
                            <option value="entregado">Entregado</option>
                            <option value="cancelado">Cancelado</option>
                          </select>
                        </td>
                        <td className="py-4 px-6">
                          <button
                            onClick={() => {
                              const orderDetails = `
PEDIDO #${order.id.slice(0, 8).toUpperCase()}

CLIENTE:
Nombre: ${order.customer.name}
Email: ${order.customer.email}
Teléfono: ${order.customer.phone}
Dirección: ${order.customer.address}, ${order.customer.city} (${order.customer.postalCode})

PRODUCTOS:
${order.items?.map(item => `- ${item.name} (Talle: ${item.size}) x${item.quantity} = $${(item.price * item.quantity).toLocaleString('es-AR')}`).join('\n')}

TOTAL: $${order.total.toLocaleString('es-AR')}
PAGO: ${order.paymentMethod}
ENTREGA: ${order.deliveryMethod}
ESTADO: ${order.status}

NOTAS: ${order.customer.notes || 'Sin notas'}
                              `;
                              alert(orderDetails);
                            }}
                            className="text-black hover:text-gray-600 transition-colors p-2 hover:bg-gray-100 rounded-lg"
                          >
                            <FiEye className="w-5 h-5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

 {/* Product Modal MEJORADO con talles flexibles */}
{showProductModal && (
  <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in overflow-y-auto">
    <div className="bg-white rounded-2xl max-w-2xl w-full my-8 shadow-2xl animate-scale-in">
      <div className="p-6 max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-3xl font-bold gradient-text">
            {editingProduct ? 'Editar Producto' : 'Agregar Producto'}
          </h2>
          <button
            onClick={() => {
              setShowProductModal(false);
              setEditingProduct(null);
            }}
            className="text-gray-500 hover:text-black transition-colors p-2 hover:bg-gray-100 rounded-lg"
          >
            <FiX className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSaveProduct} className="space-y-4">
          <div>
            <label className="block text-sm font-bold mb-2 text-gray-700">Nombre del Producto *</label>
            <input
              type="text"
              name="name"
              value={productForm.name}
              onChange={handleProductFormChange}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-black focus:border-black transition-all"
              placeholder="Ej: Remera Básica Negra"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-bold mb-2 text-gray-700">Descripción</label>
            <textarea
              name="description"
              value={productForm.description}
              onChange={handleProductFormChange}
              rows="3"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-black focus:border-black transition-all resize-none"
              placeholder="Describe el producto..."
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold mb-2 text-gray-700">Precio *</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 font-bold">$</span>
                <input
                  type="number"
                  name="price"
                  value={productForm.price}
                  onChange={handleProductFormChange}
                  className="w-full pl-8 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-black focus:border-black transition-all"
                  placeholder="15000"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold mb-2 text-gray-700">Stock Total *</label>
              <input
                type="number"
                name="stock"
                value={productForm.stock}
                onChange={handleProductFormChange}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-black focus:border-black transition-all"
                placeholder="50"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold mb-2 text-gray-700">Categoría *</label>
            <select
              name="category"
              value={productForm.category}
              onChange={handleProductFormChange}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-black focus:border-black transition-all cursor-pointer"
              required
            >
              <option value="hombre">Hombre</option>
              <option value="mujer">Mujer</option>
              <option value="accesorios">Accesorios</option>
            </select>
          </div>

          {/* NUEVO: Sistema de talles flexible */}
          <div>
            <label className="block text-sm font-bold mb-2 text-gray-700">Talles Disponibles *</label>
            <div className="space-y-3">
              {/* Opción: Talle único */}
              <label className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
                <input
                  type="radio"
                  name="sizeType"
                  value="unique"
                  checked={productForm.sizeType === 'unique'}
                  onChange={(e) => {
                    setProductForm({
                      ...productForm,
                      sizeType: e.target.value,
                      sizes: ['Único']
                    });
                  }}
                  className="w-4 h-4"
                />
                <div>
                  <span className="font-semibold">Talle Único</span>
                  <p className="text-xs text-gray-600">Ideal para accesorios (gorras, carteras, etc.)</p>
                </div>
              </label>

              {/* Opción: Talles estándar */}
              <label className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
                <input
                  type="radio"
                  name="sizeType"
                  value="standard"
                  checked={productForm.sizeType === 'standard'}
                  onChange={(e) => {
                    setProductForm({
                      ...productForm,
                      sizeType: e.target.value,
                      sizes: ['S', 'M', 'L', 'XL']
                    });
                  }}
                  className="w-4 h-4"
                />
                <div>
                  <span className="font-semibold">Talles Estándar</span>
                  <p className="text-xs text-gray-600">S, M, L, XL</p>
                </div>
              </label>

              {/* Opción: Talles extendidos */}
              <label className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
                <input
                  type="radio"
                  name="sizeType"
                  value="extended"
                  checked={productForm.sizeType === 'extended'}
                  onChange={(e) => {
                    setProductForm({
                      ...productForm,
                      sizeType: e.target.value,
                      sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL']
                    });
                  }}
                  className="w-4 h-4"
                />
                <div>
                  <span className="font-semibold">Talles Extendidos</span>
                  <p className="text-xs text-gray-600">XS, S, M, L, XL, XXL</p>
                </div>
              </label>

              {/* Opción: Talles personalizados */}
              <label className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
                <input
                  type="radio"
                  name="sizeType"
                  value="custom"
                  checked={productForm.sizeType === 'custom'}
                  onChange={(e) => {
                    setProductForm({
                      ...productForm,
                      sizeType: e.target.value,
                      sizes: []
                    });
                  }}
                  className="w-4 h-4"
                />
                <div>
                  <span className="font-semibold">Talles Personalizados</span>
                  <p className="text-xs text-gray-600">Define tus propios talles</p>
                </div>
              </label>

              {/* Input para talles personalizados */}
              {productForm.sizeType === 'custom' && (
                <div className="ml-7 mt-2">
                  <input
                    type="text"
                    placeholder="Ej: 38,39,40,41,42 o XXS,XS,S,M,L"
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-black focus:border-black transition-all text-sm"
                    onChange={(e) => {
                      const sizes = e.target.value.split(',').map(s => s.trim()).filter(s => s !== '');
                      setProductForm({
                        ...productForm,
                        sizes: sizes
                      });
                    }}
                  />
                  <p className="text-xs text-gray-500 mt-1">Separa los talles con comas</p>
                </div>
              )}
            </div>

            {/* Preview de talles seleccionados */}
            <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm font-semibold text-blue-900 mb-2">Talles seleccionados:</p>
              <div className="flex flex-wrap gap-2">
                {productForm.sizes && productForm.sizes.length > 0 ? (
                  productForm.sizes.map((size, index) => (
                    <span key={index} className="px-3 py-1 bg-white border border-blue-300 rounded-full text-sm font-medium">
                      {size}
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-gray-500 italic">Ningún talle seleccionado</span>
                )}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold mb-2 text-gray-700">URL de Imagen</label>
            <input
              type="url"
              name="image"
              value={productForm.image}
              onChange={handleProductFormChange}
              placeholder="https://ejemplo.com/imagen.jpg"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-black focus:border-black transition-all"
            />
            {productForm.image && (
              <div className="mt-3 rounded-xl overflow-hidden border-2 border-gray-200">
                <img src={productForm.image} alt="Preview" className="w-full h-48 object-cover" />
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
            <input
              type="checkbox"
              name="isNew"
              checked={productForm.isNew}
              onChange={handleProductFormChange}
              className="w-5 h-5 rounded border-gray-300 text-black focus:ring-black cursor-pointer"
            />
            <label className="text-sm font-bold cursor-pointer">Marcar como producto nuevo</label>
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={() => {
                setShowProductModal(false);
                setEditingProduct(null);
              }}
              className="flex-1 bg-gray-100 text-black px-6 py-3 rounded-xl font-semibold hover:bg-gray-200 transition-all"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 bg-black text-white px-6 py-3 rounded-xl font-semibold hover:bg-gray-800 transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
            >
              <FiCheck />
              {editingProduct ? 'Actualizar' : 'Guardar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
)}
      </div>
    </div>
  );
};

// Componente de Tarjeta de Estadística mejorado
const StatCard = ({ icon: Icon, title, value, color, trend, alert }) => {
  const colorClasses = {
    green: 'from-green-500 to-green-600',
    blue: 'from-blue-500 to-blue-600',
    purple: 'from-purple-500 to-purple-600',
    orange: 'from-orange-500 to-orange-600'
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 hover-lift">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${colorClasses[color]} flex items-center justify-center shadow-lg`}>
          <Icon className="w-7 h-7 text-white" />
        </div>
        {trend && (
          <div className={`flex items-center gap-1 text-sm font-bold px-3 py-1 rounded-full ${
            trend.startsWith('+') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
          }`}>
            {trend.startsWith('+') ? <FiTrendingUp className="w-4 h-4" /> : <FiTrendingUp className="w-4 h-4 transform rotate-180" />}
            {trend}
          </div>
        )}
        {alert && (
          <div className="animate-pulse">
            <span className="inline-flex h-3 w-3 rounded-full bg-red-500"></span>
          </div>
        )}
      </div>
      <p className="text-gray-600 text-sm font-medium mb-2">{title}</p>
      <p className="text-4xl font-bold gradient-text">{value}</p>
    </div>
  );
};

export default Admin;