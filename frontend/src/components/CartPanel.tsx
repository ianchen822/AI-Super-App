import React from 'react';
import { ShoppingCart, X } from 'lucide-react';
import { useCartStore } from '../store/useCartStore';
import { useUIStore } from '../store/useUIStore';

export const CartPanel = () => {
  const { items, isOpen, setIsOpen, checkout, removeFromCart } = useCartStore();
  const highlightedElementId = useUIStore(state => state.highlightedElementId);

  if (!isOpen) return null;

  const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const isCartHighlighted = highlightedElementId === 'cart-panel';
  const isCheckoutHighlighted = highlightedElementId === 'checkout-btn';

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div 
        className="absolute inset-0 bg-black/30 backdrop-blur-sm" 
        onClick={() => setIsOpen(false)}
      />
      <div 
        id="cart-panel"
        className={`relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col ${isCartHighlighted ? 'ai-highlight' : ''}`}
      >
        <div className="p-4 border-b flex justify-between items-center bg-gray-50">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-indigo-500" />
            Your Cart
          </h2>
          <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-gray-200 rounded-full">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {items.length === 0 ? (
            <div className="text-center text-gray-400 mt-10">Your cart is empty</div>
          ) : (
            items.map(item => (
              <div key={item.id} className="flex gap-4 border-b pb-4">
                <img src={item.image || 'https://via.placeholder.com/150'} alt={item.name} className="w-20 h-20 object-cover rounded-md" />
                <div className="flex-1">
                  <h4 className="font-medium">{item.name}</h4>
                  <p className="text-gray-500 text-sm">Qty: {item.quantity}</p>
                  <p className="font-semibold mt-1">${(item.price * item.quantity).toFixed(2)}</p>
                </div>
                <button 
                  id={`remove-btn-${item.id}`}
                  onClick={() => removeFromCart(item.id)}
                  className={`text-gray-400 hover:text-red-500 transition-colors ${highlightedElementId === 'remove-btn-'+item.id ? 'ai-highlight' : ''}`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="p-4 border-t bg-gray-50">
          <div className="flex justify-between mb-4 font-semibold text-lg">
            <span>Total:</span>
            <span>${total.toFixed(2)}</span>
          </div>
          <button
            id="checkout-btn"
            onClick={() => { checkout(); alert("Checked out manual") }}
            disabled={items.length === 0}
            className={`w-full py-3 rounded-lg text-white font-medium transition-all ${
              items.length === 0 ? 'bg-gray-300' : 'bg-indigo-600 hover:bg-indigo-700'
            } ${isCheckoutHighlighted ? 'ai-highlight' : ''}`}
          >
            Checkout Now
          </button>
        </div>
      </div>
    </div>
  );
};
