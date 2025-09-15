import React from 'react';

interface AddressInputProps {
  receiverAddress: string;
  setReceiverAddress: (address: string) => void;
  useConnectedWallet: boolean;
  setUseConnectedWallet: (use: boolean) => void;
  connectedAddress: string;
  connected: boolean;
}

export const AddressInput: React.FC<AddressInputProps> = ({
  receiverAddress,
  setReceiverAddress,
  useConnectedWallet,
  setUseConnectedWallet,
  connectedAddress,
  connected
}) => {
  return (
    <div className="bg-white rounded-2xl shadow-neumorphism p-6">
      <h2 className="text-xl font-semibold text-gray-800 mb-4 pixel-subtitle">
        🎯 接收地址设置
      </h2>
      
      <div className="space-y-4">
        {/* 选项切换 */}
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={() => setUseConnectedWallet(true)}
            disabled={!connected}
            className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all duration-200 ${
              useConnectedWallet && connected
                ? 'bg-red-500 text-white shadow-neumorphism-button'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            } ${!connected ? 'opacity-50 cursor-not-allowed' : ''} pixel-option-button`}
          >
            💼 使用已连接的钱包
          </button>
          
          <button
            onClick={() => setUseConnectedWallet(false)}
            className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all duration-200 ${
              !useConnectedWallet
                ? 'bg-red-500 text-white shadow-neumorphism-button'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            } pixel-option-button`}
          >
            ✏️ 手动输入地址
          </button>
        </div>
        
        {/* 已连接钱包显示 */}
        {useConnectedWallet && connected && (
          <div className="p-4 bg-green-50 border border-green-200 rounded-xl">
            <p className="text-sm text-green-700 mb-2 pixel-text">
              ✅ 已选择使用已连接的钱包作为接收地址
            </p>
            <p className="font-mono text-sm text-green-800 bg-green-100 p-2 rounded break-all">
              {connectedAddress}
            </p>
          </div>
        )}
        
        {/* 警告信息 - 没有连接钱包但选择使用已连接钱包 */}
        {useConnectedWallet && !connected && (
          <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
            <p className="text-sm text-yellow-700 pixel-warning">
              ⚠️ 请先连接您的 Solana 钱包或选择手动输入地址
            </p>
          </div>
        )}
        
        {/* 手动输入地址 */}
        {!useConnectedWallet && (
          <div>
            <label htmlFor="receiver-address" className="block text-sm font-medium text-gray-700 mb-2 pixel-text">
              接收资金的钱包地址
            </label>
            
            <input
              id="receiver-address"
              type="text"
              value={receiverAddress}
              onChange={(e) => setReceiverAddress(e.target.value)}
              placeholder="输入 Solana 钱包地址 (以 1-9, A-H, J-N, P-Z 开头的 Base58 格式)"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 font-mono text-sm shadow-neumorphism-input pixel-input"
            />
            
            {receiverAddress && receiverAddress.length > 0 && (
              <div className="mt-2">
                {receiverAddress.length >= 32 && receiverAddress.length <= 44 ? (
                  <p className="text-green-600 text-sm pixel-success">
                    ✅ 地址格式看起来正确
                  </p>
                ) : (
                  <p className="text-red-600 text-sm pixel-error">
                    ❌ 地址格式不正确，Solana 地址通常长度为 32-44 个字符
                  </p>
                )}
              </div>
            )}
            
            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-blue-800 text-sm pixel-info">
                📝 <strong>示例地址：</strong>
                <br />
                <code className="bg-blue-100 px-2 py-1 rounded text-xs break-all">
                  7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU
                </code>
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};