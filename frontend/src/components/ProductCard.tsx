import React from 'react';
import { useCartStore, Product } from '../store/useCartStore';
import { useUIStore } from '../store/useUIStore';

export const ProductCard = ({ product }: { product: Product }) => {
  const addToCart = useCartStore(state => state.addToCart);
  const highlightedElementId = useUIStore(state => state.highlightedElementId);
  const isHighlighted = highlightedElementId === `product-${product.id}`;

  return (
    <div 
      id={`product-${product.id}`}
      className={`bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow ${isHighlighted ? 'ai-highlight' : ''}`}
    >
      <div className="h-48 overflow-hidden">
        <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
      </div>
      <div className="p-4">
        <div className="text-xs text-indigo-500 font-semibold uppercase tracking-wider mb-1">{product.category}</div>
        <h3 className="font-medium text-gray-900 mb-1">{product.name}</h3>
        <p className="text-gray-600 font-medium">${product.price.toFixed(2)}</p>
        
        <button 
          onClick={() => addToCart(product)}
          className="mt-4 w-full bg-gray-900 text-white rounded-lg py-2 text-sm font-medium hover:bg-gray-800 transition-colors"
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
};
