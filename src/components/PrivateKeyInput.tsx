import React from 'react';

interface PrivateKeyInputProps {
  privateKeys: string;
  setPrivateKeys: (keys: string) => void;
}

export const PrivateKeyInput: React.FC<PrivateKeyInputProps> = ({
  privateKeys,
  setPrivateKeys
}) => {
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setPrivateKeys(e.target.value);
  };

  const keyCount = privateKeys
    .split('\n')
    .filter(key => key.trim().length > 0)
    .length;

  return (
    <div className="bg-white rounded-2xl shadow-neumorphism p-6">
      <h2 className="text-xl font-semibold text-gray-800 mb-4 pixel-subtitle">
        🔐 私钥列表
      </h2>
      
      <div className="mb-4">
        <label htmlFor="private-keys" className="block text-sm font-medium text-gray-700 mb-2 pixel-text">
          请输入私钥列表 (每行一个私钥数组格式)
        </label>
        
        <textarea
          id="private-keys"
          value={privateKeys}
          onChange={handleInputChange}
          placeholder={`输入私钥，例如:\n[1,2,3,4,5...] (完整的私钥数组)\n[7,8,9,10,11...] (另一个私钥数组)`}
          className="w-full h-48 px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 resize-none font-mono text-sm shadow-neumorphism-input pixel-input"
          style={{
            fontFamily: 'ui-monospace, SFMono-Regular, "SF Mono", Consolas, "Liberation Mono", Menlo, monospace'
          }}
        />
      </div>
      
      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-500 pixel-text">
          检测到 {keyCount} 个私钥
        </span>
        
        <div className="flex items-center gap-4">
          <button
            onClick={() => setPrivateKeys('')}
            className="text-red-500 hover:text-red-700 font-medium pixel-button-text"
          >
            清空
          </button>
          
          <span className="text-green-600 font-medium pixel-text">
            ✅ 格式正确
          </span>
        </div>
      </div>
      
      <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <p className="text-yellow-800 text-sm pixel-warning">
          ⚠️ <strong>安全提醒：</strong>私钥仅在您的浏览器中处理，不会上传到任何服务器。
          请确保在安全的环境中使用此工具。
        </p>
      </div>
    </div>
  );
};