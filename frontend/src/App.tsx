import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ShoppingPage } from './pages/ShoppingPage';
import { AIAssistantPanel } from './components/ai/AIAssistantPanel';
import { useAILayer } from './ai/useAILayer';

function App() {
  // Initialize AI integration layer
  useAILayer();

  return (
    <BrowserRouter>
      <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-indigo-50 to-purple-50">
        <Routes>
          <Route path="/" element={<ShoppingPage />} />
        </Routes>
        
        {/* The floating AI Assistant Panel */}
        <AIAssistantPanel />
      </div>
    </BrowserRouter>
  );
}

export default App;
