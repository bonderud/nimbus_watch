import { useState } from 'react';
import { UseCaseSelector } from '@/components/layout/UseCaseSelector';
import { FilterPanel } from '@/components/layout/FilterPanel';
import { ResultsPanel } from '@/components/layout/ResultsPanel';
import { ChatInterface } from '@/components/layout/ChatInterface';

function App() {
  const [showChat, setShowChat] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🌩️</span>
              <h1 className="text-xl font-semibold">Nimbus Watch</h1>
            </div>
            <button
              onClick={() => setShowChat(!showChat)}
              className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90"
            >
              <span>💬</span>
              <span>{showChat ? 'Hide Chat' : 'Ask AI'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Use Case Selector */}
      <div className="border-b border-border bg-card">
        <div className="container mx-auto px-4">
          <UseCaseSelector />
        </div>
      </div>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <div className="flex gap-6">
          {/* Filters Sidebar */}
          <aside className="w-80 flex-shrink-0">
            <FilterPanel />
          </aside>

          {/* Results Area */}
          <div className="flex-1">
            <ResultsPanel />
          </div>

          {/* Chat Sidebar */}
          {showChat && (
            <aside className="w-96 flex-shrink-0">
              <ChatInterface />
            </aside>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
