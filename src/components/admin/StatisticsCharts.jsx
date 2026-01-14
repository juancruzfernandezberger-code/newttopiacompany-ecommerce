import { useState, useEffect, useMemo } from 'react';
import { 
  FiTrendingUp, 
  FiTrendingDown, 
  FiDollarSign, 
  FiShoppingBag,
  FiUsers,
  FiPackage,
  FiCalendar
} from 'react-icons/fi';

const StatisticsCharts = ({ orders, products }) => {
  const [timeRange, setTimeRange] = useState('month'); // week, month, year, all
  const [chartData, setChartData] = useState(null);

  // Calcular estadísticas avanzadas
  const statistics = useMemo(() => {
    if (!orders || orders.length === 0) return null;

    const now = new Date();
    const filterByTimeRange = (date) => {
      const orderDate = date?.toDate ? date.toDate() : new Date(date);
      
      switch(timeRange) {
        case 'week':
          return orderDate >= new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        case 'month':
          return orderDate >= new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        case 'year':
          return orderDate >= new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
        default:
          return true;
      }
    };

    const filteredOrders = orders.filter(order => 
      order.createdAt && filterByTimeRange(order.createdAt)
    );

    // Ingresos totales
    const totalRevenue = filteredOrders.reduce((sum, order) => sum + (order.total || 0), 0);

    // Pedidos completados
    const completedOrders = filteredOrders.filter(o => o.status === 'entregado').length;

    // Ticket promedio
    const averageTicket = filteredOrders.length > 0 
      ? totalRevenue / filteredOrders.length 
      : 0;

    // Productos más vendidos
    const productSales = {};
    filteredOrders.forEach(order => {
      order.items?.forEach(item => {
        if (!productSales[item.id]) {
          productSales[item.id] = {
            name: item.name,
            quantity: 0,
            revenue: 0
          };
        }
        productSales[item.id].quantity += item.quantity;
        productSales[item.id].revenue += item.price * item.quantity;
      });
    });

    const topProducts = Object.values(productSales)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    // Ventas por categoría
    const categorySales = {};
    filteredOrders.forEach(order => {
      order.items?.forEach(item => {
        const product = products.find(p => p.id === item.id);
        const category = product?.category || 'Sin categoría';
        
        if (!categorySales[category]) {
          categorySales[category] = {
            quantity: 0,
            revenue: 0
          };
        }
        categorySales[category].quantity += item.quantity;
        categorySales[category].revenue += item.price * item.quantity;
      });
    });

    // Ventas por día (últimos 30 días)
    const dailySales = {};
    for (let i = 29; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dateKey = date.toISOString().split('T')[0];
      dailySales[dateKey] = { revenue: 0, orders: 0 };
    }

    filteredOrders.forEach(order => {
      if (order.createdAt) {
        const orderDate = order.createdAt.toDate ? order.createdAt.toDate() : new Date(order.createdAt);
        const dateKey = orderDate.toISOString().split('T')[0];
        if (dailySales[dateKey]) {
          dailySales[dateKey].revenue += order.total || 0;
          dailySales[dateKey].orders += 1;
        }
      }
    });

    // Conversión de métodos de pago
    const paymentMethods = {};
    filteredOrders.forEach(order => {
      const method = order.paymentMethod || 'Sin especificar';
      paymentMethods[method] = (paymentMethods[method] || 0) + 1;
    });

    // Métodos de entrega
    const deliveryMethods = {};
    filteredOrders.forEach(order => {
      const method = order.deliveryMethod || 'Sin especificar';
      deliveryMethods[method] = (deliveryMethods[method] || 0) + 1;
    });

    // Clientes únicos
    const uniqueCustomers = new Set(
      filteredOrders.map(order => order.customer?.email)
    ).size;

    // Tasa de conversión por estado
    const statusCount = {};
    filteredOrders.forEach(order => {
      const status = order.status || 'Sin estado';
      statusCount[status] = (statusCount[status] || 0) + 1;
    });

    // Comparación con período anterior
    const previousPeriodStart = timeRange === 'week' ? 14 : timeRange === 'month' ? 60 : 730;
    const previousOrders = orders.filter(order => {
      if (!order.createdAt) return false;
      const orderDate = order.createdAt.toDate ? order.createdAt.toDate() : new Date(order.createdAt);
      const daysAgo = (now - orderDate) / (1000 * 60 * 60 * 24);
      return daysAgo >= (previousPeriodStart / 2) && daysAgo < previousPeriodStart;
    });

    const previousRevenue = previousOrders.reduce((sum, order) => sum + (order.total || 0), 0);
    const revenueGrowth = previousRevenue > 0 
      ? ((totalRevenue - previousRevenue) / previousRevenue) * 100 
      : 0;

    return {
      totalRevenue,
      completedOrders,
      averageTicket,
      topProducts,
      categorySales,
      dailySales,
      paymentMethods,
      deliveryMethods,
      uniqueCustomers,
      statusCount,
      revenueGrowth,
      totalOrders: filteredOrders.length,
      previousRevenue
    };
  }, [orders, products, timeRange]);

  if (!statistics) {
    return (
      <div className="text-center py-10 text-gray-500">
        No hay datos disponibles
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Time Range Selector */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Estadísticas y Analytics</h2>
        <div className="flex gap-2">
          {['week', 'month', 'year', 'all'].map(range => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                timeRange === range
                  ? 'bg-black text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {range === 'week' ? 'Semana' : 
               range === 'month' ? 'Mes' : 
               range === 'year' ? 'Año' : 'Todo'}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards con Comparación */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard
          icon={FiDollarSign}
          title="Ingresos Totales"
          value={`$${statistics.totalRevenue.toLocaleString('es-AR')}`}
          growth={statistics.revenueGrowth}
          color="green"
        />
        <KPICard
          icon={FiShoppingBag}
          title="Pedidos"
          value={statistics.totalOrders}
          subtitle={`${statistics.completedOrders} completados`}
          color="blue"
        />
        <KPICard
          icon={FiUsers}
          title="Clientes Únicos"
          value={statistics.uniqueCustomers}
          color="purple"
        />
        <KPICard
          icon={FiPackage}
          title="Ticket Promedio"
          value={`$${statistics.averageTicket.toLocaleString('es-AR', { maximumFractionDigits: 0 })}`}
          color="orange"
        />
      </div>

      {/* Gráfico de Ventas Diarias */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
          <FiTrendingUp className="text-green-500" />
          Evolución de Ventas (Últimos 30 días)
        </h3>
        <DailySalesChart data={statistics.dailySales} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Top Productos */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold mb-6">Productos Más Vendidos</h3>
          <div className="space-y-4">
            {statistics.topProducts.map((product, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-black text-white rounded-full flex items-center justify-center font-bold">
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-semibold">{product.name}</p>
                    <p className="text-sm text-gray-600">{product.quantity} unidades</p>
                  </div>
                </div>
                <p className="font-bold text-green-600">
                  ${product.revenue.toLocaleString('es-AR')}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Ventas por Categoría */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold mb-6">Ventas por Categoría</h3>
          <div className="space-y-4">
            {Object.entries(statistics.categorySales).map(([category, data]) => {
              const percentage = (data.revenue / statistics.totalRevenue) * 100;
              return (
                <div key={category}>
                  <div className="flex justify-between mb-2">
                    <span className="font-medium capitalize">{category}</span>
                    <span className="text-gray-600">
                      ${data.revenue.toLocaleString('es-AR')} ({percentage.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-black to-gray-700 h-full rounded-full transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Métodos de Pago */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold mb-6">Métodos de Pago</h3>
          <div className="space-y-3">
            {Object.entries(statistics.paymentMethods).map(([method, count]) => {
              const percentage = (count / statistics.totalOrders) * 100;
              return (
                <div key={method} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="font-medium capitalize">{method}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-gray-600">{count} pedidos</span>
                    <span className="font-bold">{percentage.toFixed(1)}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Estados de Pedidos */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold mb-6">Estado de Pedidos</h3>
          <div className="space-y-3">
            {Object.entries(statistics.statusCount).map(([status, count]) => {
              const percentage = (count / statistics.totalOrders) * 100;
              const statusColors = {
                'pendiente': 'bg-yellow-100 text-yellow-800',
                'pagado': 'bg-blue-100 text-blue-800',
                'en proceso': 'bg-purple-100 text-purple-800',
                'entregado': 'bg-green-100 text-green-800',
                'cancelado': 'bg-red-100 text-red-800'
              };
              
              return (
                <div key={status} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${statusColors[status] || 'bg-gray-100 text-gray-800'}`}>
                    {status}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-gray-600">{count} pedidos</span>
                    <span className="font-bold">{percentage.toFixed(1)}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

// Componente de KPI Card
const KPICard = ({ icon: Icon, title, value, subtitle, growth, color }) => {
  const colorClasses = {
    green: 'bg-green-100 text-green-600',
    blue: 'bg-blue-100 text-blue-600',
    purple: 'bg-purple-100 text-purple-600',
    orange: 'bg-orange-100 text-orange-600'
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${colorClasses[color]}`}>
          <Icon className="w-6 h-6" />
        </div>
        {growth !== undefined && (
          <div className={`flex items-center gap-1 text-sm font-medium ${growth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {growth >= 0 ? <FiTrendingUp /> : <FiTrendingDown />}
            {Math.abs(growth).toFixed(1)}%
          </div>
        )}
      </div>
      <p className="text-gray-600 text-sm mb-1">{title}</p>
      <p className="text-3xl font-bold mb-1">{value}</p>
      {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
    </div>
  );
};

// Componente de Gráfico Simple
const DailySalesChart = ({ data }) => {
  const entries = Object.entries(data);
  const maxRevenue = Math.max(...entries.map(([_, d]) => d.revenue));

  return (
    <div className="space-y-2">
      <div className="flex items-end justify-between gap-1 h-64">
        {entries.map(([date, sales]) => {
          const height = maxRevenue > 0 ? (sales.revenue / maxRevenue) * 100 : 0;
          const dateObj = new Date(date);
          const day = dateObj.getDate();
          
          return (
            <div key={date} className="flex-1 flex flex-col items-center gap-2 group">
              <div className="relative w-full">
                <div
                  className="w-full bg-gradient-to-t from-black to-gray-700 rounded-t-lg transition-all duration-300 hover:from-gray-700 hover:to-gray-900 cursor-pointer"
                  style={{ height: `${height}%`, minHeight: sales.revenue > 0 ? '4px' : '0' }}
                  title={`${date}\nVentas: $${sales.revenue.toLocaleString('es-AR')}\nPedidos: ${sales.orders}`}
                />
                {/* Tooltip */}
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block bg-black text-white text-xs rounded px-2 py-1 whitespace-nowrap z-10">
                  ${sales.revenue.toLocaleString('es-AR')}
                  <br />
                  {sales.orders} pedidos
                </div>
              </div>
              {day % 5 === 0 && (
                <span className="text-xs text-gray-500">{day}</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StatisticsCharts;