// Función para trackear eventos de compra
export const trackPurchase = (orderId, total, items) => {
  // Aquí puedes integrar Google Analytics, Meta Pixel, etc.
  console.log('Purchase tracked:', { orderId, total, items });
  
  // Ejemplo con Google Analytics 4
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', 'purchase', {
      transaction_id: orderId,
      value: total,
      currency: 'ARS',
      items: items.map(item => ({
        item_id: item.id,
        item_name: item.name,
        price: item.price,
        quantity: item.quantity
      }))
    });
  }
};

// Función para trackear vistas de producto
export const trackProductView = (product) => {
  console.log('Product viewed:', product);
  
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', 'view_item', {
      items: [{
        item_id: product.id,
        item_name: product.name,
        price: product.price
      }]
    });
  }
};

// Función para trackear items agregados al carrito
export const trackAddToCart = (product, size) => {
  console.log('Added to cart:', { product, size });
  
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', 'add_to_cart', {
      items: [{
        item_id: product.id,
        item_name: product.name,
        price: product.price
      }]
    });
  }
};