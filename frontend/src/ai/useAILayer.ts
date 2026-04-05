import { useEffect, useRef } from 'react';
import { useCartStore } from '../store/useCartStore';
import { useUIStore } from '../store/useUIStore';

export function useAILayer() {
  const wsRef = useRef<WebSocket | null>(null);
  const addToCart = useCartStore((state) => state.addToCart);
  const setIsOpen = useCartStore((state) => state.setIsOpen);
  const checkout = useCartStore((state) => state.checkout);
  const removeFromCart = useCartStore((state) => state.removeFromCart);
  const { highlightElement, clearHighlight, setSearchQuery, addAIStep, updateAIStep, clearAISteps } = useUIStore();

  useEffect(() => {
    const ws = new WebSocket('ws://localhost:8000/ws/ai');
    wsRef.current = ws;

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        
        switch (data.type) {
          case 'step':
            // New reasoning step
            addAIStep({ id: data.id, step: data.text });
            break;
            
          case 'step_complete':
            updateAIStep(data.id, 'completed');
            clearHighlight();
            break;

          case 'action':
            // The agent wants to execute a UI tool!
            const { tool, args } = data;
            console.log(`Executing AI Tool: ${tool}`, args);
            
            // Artificial delay to make actions visible to human
            setTimeout(() => {
              executeUITool(tool, args);
            }, 500);
            break;
          
          case 'cancel_ack':
            clearHighlight();
            clearAISteps();
            break;
        }
      } catch (err) {
        console.error("Failed to parse AI message", err);
      }
    };

    return () => {
      ws.close();
    };
  }, []);

  // FRONTEND ACTION DISPATCHER
  const executeUITool = (tool: string, args: Record<string, any>) => {
    switch (tool) {
      case 'type_search':
        highlightElement('search-bar');
        setSearchQuery(args.query);
        break;
        
      case 'click_add_to_cart':
        highlightElement(`product-${args.productId}`);
        // We simulate clicking by firing the state function directly 
        // In a real app we'd fetch the product details from the store or backend
        // Here we'll pass a proxy product since we only need the ID to add tracking
        addToCart({
            id: args.productId, 
            name: args.productName || 'Added Product', 
            price: args.price || 0, 
            category: 'misc', 
            image: ''
        });
        break;
        
      case 'open_cart':
        highlightElement('cart-panel');
        setIsOpen(true);
        break;
        
      case 'click_remove_from_cart':
        highlightElement(`remove-btn-${args.productId}`);
        removeFromCart(args.productId);
        break;

      case 'navigate_home':
        highlightElement('site-logo');
        setSearchQuery('');
        break;

      case 'close_cart':
        setIsOpen(false);
        break;
        
      case 'click_checkout':
        highlightElement('checkout-btn');
        checkout();
        alert("AI successfully completed checkout process!");
        break;
        
      default:
        console.warn(`Unknown frontend tool: ${tool}`);
    }
  };

  return wsRef;
}
