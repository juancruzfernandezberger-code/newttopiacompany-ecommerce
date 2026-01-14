import { useCartStore } from '../store/useCartStore';
import { FiTrash2, FiPlus, FiMinus } from 'react-icons/fi';

const CartItem = ({ item }) => {
  const { removeItem, updateQuantity } = useCartStore();

  const handleIncrement = () => {
    updateQuantity(item.id, item.size, item.quantity + 1);
  };

  const handleDecrement = () => {
    if (item.quantity > 1) {
      updateQuantity(item.id, item.size, item.quantity - 1);
    }
  };

  const handleRemove = () => {
    removeItem(item.id, item.size);
  };

  return (
    <div className="bg-white rounded-lg p-3 shadow-sm w-full overflow-hidden">
      {/* Layout Mobile: Todo en columna */}
      <div className="flex flex-col sm:hidden gap-3">
        {/* Fila 1: Imagen + Info básica */}
        <div className="flex gap-3">
          <img
            src={item.image || 'https://via.placeholder.com/80'}
            alt={item.name}
            className="w-16 h-16 object-cover rounded flex-shrink-0"
          />
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-sm line-clamp-2 mb-1">
              {item.name}
            </h3>
            <p className="text-xs text-gray-500">
              Talle: {item.size}
            </p>
          </div>
          <button
            onClick={handleRemove}
            className="p-1 text-red-500 hover:bg-red-50 rounded h-fit"
          >
            <FiTrash2 className="w-4 h-4" />
          </button>
        </div>

        {/* Fila 2: Cantidad y Precio */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={handleDecrement}
              disabled={item.quantity <= 1}
              className="w-7 h-7 flex items-center justify-center border border-gray-300 rounded hover:border-black disabled:opacity-40"
            >
              <FiMinus className="w-3 h-3" />
            </button>
            <span className="font-semibold text-sm w-6 text-center">
              {item.quantity}
            </span>
            <button
              onClick={handleIncrement}
              className="w-7 h-7 flex items-center justify-center border border-gray-300 rounded hover:border-black"
            >
              <FiPlus className="w-3 h-3" />
            </button>
          </div>
          <span className="font-bold text-base">
            ${(item.price * item.quantity).toLocaleString('es-AR')}
          </span>
        </div>
      </div>

      {/* Layout Tablet/Desktop: Todo en fila */}
      <div className="hidden sm:flex items-center gap-4">
        <img
          src={item.image || 'https://via.placeholder.com/100'}
          alt={item.name}
          className="w-20 h-20 md:w-24 md:h-24 object-cover rounded flex-shrink-0"
        />
        
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-base md:text-lg mb-1 truncate">
            {item.name}
          </h3>
          <p className="text-sm text-gray-500">
            Talle: {item.size}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleDecrement}
            disabled={item.quantity <= 1}
            className="w-8 h-8 md:w-9 md:h-9 flex items-center justify-center border-2 border-gray-300 rounded hover:border-black disabled:opacity-40"
          >
            <FiMinus className="w-4 h-4" />
          </button>
          <span className="font-semibold w-8 text-center">
            {item.quantity}
          </span>
          <button
            onClick={handleIncrement}
            className="w-8 h-8 md:w-9 md:h-9 flex items-center justify-center border-2 border-gray-300 rounded hover:border-black"
          >
            <FiPlus className="w-4 h-4" />
          </button>
        </div>

        <span className="font-bold text-lg md:text-xl w-24 md:w-32 text-right">
          ${(item.price * item.quantity).toLocaleString('es-AR')}
        </span>

        <button
          onClick={handleRemove}
          className="p-2 text-red-500 hover:bg-red-50 rounded"
        >
          <FiTrash2 className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default CartItem;