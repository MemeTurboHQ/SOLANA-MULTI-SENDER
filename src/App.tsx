import React from 'react';
import { SolanaWalletProvider } from './components/WalletProvider';
import { FundsCollector } from './components/FundsCollector';
import './pixel-styles.css';

function App() {
  return (
    <SolanaWalletProvider>
      <div className="App">
        <FundsCollector />
      </div>
    </SolanaWalletProvider>
  );
}

export default App;