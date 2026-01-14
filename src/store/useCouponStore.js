import { create } from 'zustand';

export const useCouponStore = create((set) => ({
  appliedCoupon: null,
  discount: 0,

  applyCoupon: (coupon, total) => {
    let discount = 0;

    if (coupon.discountType === 'percentage') {
      discount = (total * coupon.discountValue) / 100;
      // Aplicar descuento máximo si existe
      if (coupon.maxDiscount && discount > coupon.maxDiscount) {
        discount = coupon.maxDiscount;
      }
    } else if (coupon.discountType === 'fixed') {
      discount = coupon.discountValue;
    }

    // No puede ser mayor al total
    discount = Math.min(discount, total);

    set({ appliedCoupon: coupon, discount });
  },

  removeCoupon: () => set({ appliedCoupon: null, discount: 0 }),

  getDiscount: () => {
    const state = useCouponStore.getState();
    return state.discount;
  }
}));