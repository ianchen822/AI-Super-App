import React from 'react';
import { Search, ShoppingBag } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { CartPanel } from '../components/CartPanel';
import { useCartStore } from '../store/useCartStore';
import { useUIStore } from '../store/useUIStore';
import { MOCK_PRODUCTS } from '../services/mockData';

export const ShoppingPage = () => {
  const { items, setIsOpen } = useCartStore();
  const { searchQuery, setSearchQuery, highlightedElementId } = useUIStore();

  const filteredProducts = MOCK_PRODUCTS.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const isSearchHighlighted = highlightedElementId === 'search-bar';

  return (
    <div className="min-h-screen pb-32">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-30 border-b border-indigo-50/50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div id="site-logo" className={`flex items-center gap-2 cursor-pointer p-1 transition-all ${highlightedElementId === 'site-logo' ? 'ai-highlight rounded-xl' : ''}`} onClick={() => setSearchQuery('')}>
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">AI</span>
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
              SuperShop
            </h1>
          </div>
          
          <div className="flex-1 max-w-xl mx-8 relative">
            <div id="search-bar" className={`relative rounded-full transition-all ${isSearchHighlighted ? 'ai-highlight' : ''}`}>
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input 
                type="text" 
                placeholder="Search products..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-gray-100/80 border-transparent focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 rounded-full pl-12 pr-4 py-2.5 outline-none transition-all"
              />
            </div>
          </div>

          <button 
            onClick={() => setIsOpen(true)}
            className="relative p-2 bg-indigo-50 hover:bg-indigo-100 rounded-full text-indigo-600 transition-colors"
          >
            <ShoppingBag className="w-6 h-6" />
            {items.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                {items.length}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Main Grid */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">
          {searchQuery ? `Results for "${searchQuery}"` : "Trending Now"}
        </h2>
        
        {filteredProducts.length === 0 ? (
          <div className="text-center py-20">
            <h3 className="text-lg text-gray-500 mb-2">No products found</h3>
            <p className="text-gray-400">Try a different search query</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </main>

      <CartPanel />
    </div>
  );
};
