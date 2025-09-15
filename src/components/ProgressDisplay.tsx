import React from 'react';

interface TransactionProgress {
  address: string;
  status: 'pending' | 'processing' | 'success' | 'error';
  balance?: number;
  signature?: string;
  error?: string;
}

interface ProgressDisplayProps {
  progress: TransactionProgress[];
}

export const ProgressDisplay: React.FC<ProgressDisplayProps> = ({ progress }) => {
  const getStatusIcon = (status: TransactionProgress['status']) => {
    switch (status) {
      case 'pending':
        return '⏳';
      case 'processing':
        return '🔄';
      case 'success':
        return '✅';
      case 'error':
        return '❌';
      default:
        return '⏳';
    }
  };

  const getStatusColor = (status: TransactionProgress['status']) => {
    switch (status) {
      case 'pending':
        return 'text-gray-500';
      case 'processing':
        return 'text-blue-500';
      case 'success':
        return 'text-green-500';
      case 'error':
        return 'text-red-500';
      default:
        return 'text-gray-500';
    }
  };

  const getProgressBarColor = (status: TransactionProgress['status']) => {
    switch (status) {
      case 'pending':
        return 'bg-gray-300';
      case 'processing':
        return 'bg-blue-500 pixel-progress-bar-animated';
      case 'success':
        return 'bg-green-500';
      case 'error':
        return 'bg-red-500';
      default:
        return 'bg-gray-300';
    }
  };

  const completedCount = progress.filter(p => p.status === 'success').length;
  const totalCount = progress.length;
  const overallProgress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  return (
    <div className="bg-white rounded-2xl shadow-neumorphism p-6">
      <h2 className="text-xl font-semibold text-gray-800 mb-4 pixel-subtitle">
        📈 归集进度
      </h2>
      
      {/* 总体进度 */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700 pixel-text">
            总体进度
          </span>
          <span className="text-sm font-medium text-gray-700 pixel-text">
            {completedCount}/{totalCount} ({Math.round(overallProgress)}%)
          </span>
        </div>
        
        <div className="w-full bg-gray-200 rounded-full h-4 shadow-neumorphism-inner">
          <div 
            className="bg-gradient-to-r from-red-400 to-red-600 h-4 rounded-full transition-all duration-300 pixel-progress-main"
            style={{ width: `${overallProgress}%` }}
          ></div>
        </div>
      </div>

      {/* 各个账户的详细进度 */}
      <div className="space-y-4 max-h-96 overflow-y-auto">
        {progress.map((item, index) => (
          <div 
            key={index}
            className="border border-gray-100 rounded-xl p-4 transition-all duration-200 hover:shadow-md pixel-progress-item"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <span className="text-lg">{getStatusIcon(item.status)}</span>
                <div>
                  <p className="font-mono text-sm text-gray-800">
                    {item.address.slice(0, 12)}...{item.address.slice(-12)}
                  </p>
                  {item.balance !== undefined && (
                    <p className="text-xs text-gray-500 pixel-text">
                      余额: {item.balance.toFixed(4)} SOL
                    </p>
                  )}
                </div>
              </div>
              
              <span className={`text-sm font-medium ${getStatusColor(item.status)} pixel-status`}>
                {item.status === 'pending' && '等待处理'}
                {item.status === 'processing' && '正在处理...'}
                {item.status === 'success' && '转账成功'}
                {item.status === 'error' && '处理失败'}
              </span>
            </div>
            
            {/* 进度条 */}
            <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
              <div 
                className={`h-2 rounded-full transition-all duration-300 ${getProgressBarColor(item.status)}`}
                style={{ 
                  width: item.status === 'success' ? '100%' : 
                         item.status === 'processing' ? '60%' : 
                         item.status === 'pending' ? '0%' : '100%'
                }}
              ></div>
            </div>
            
            {/* 错误信息 */}
            {item.error && (
              <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-600 text-xs pixel-error">
                  ❌ 错误: {item.error}
                </p>
              </div>
            )}
            
            {/* 成功交易签名 */}
            {item.signature && (
              <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-green-600 text-xs pixel-success">
                  ✅ 交易签名: 
                  <a 
                    href={`https://explorer.solana.com/tx/${item.signature}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="font-mono underline hover:text-green-800 ml-1"
                  >
                    {item.signature.slice(0, 12)}...{item.signature.slice(-12)}
                  </a>
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
      
      {/* 统计信息 */}
      {progress.length > 0 && (
        <div className="mt-6 pt-4 border-t border-gray-100">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            <div className="pixel-stat">
              <p className="text-2xl font-bold text-green-500">
                {progress.filter(p => p.status === 'success').length}
              </p>
              <p className="text-xs text-gray-600 pixel-text">成功</p>
            </div>
            <div className="pixel-stat">
              <p className="text-2xl font-bold text-blue-500">
                {progress.filter(p => p.status === 'processing').length}
              </p>
              <p className="text-xs text-gray-600 pixel-text">处理中</p>
            </div>
            <div className="pixel-stat">
              <p className="text-2xl font-bold text-gray-500">
                {progress.filter(p => p.status === 'pending').length}
              </p>
              <p className="text-xs text-gray-600 pixel-text">等待</p>
            </div>
            <div className="pixel-stat">
              <p className="text-2xl font-bold text-red-500">
                {progress.filter(p => p.status === 'error').length}
              </p>
              <p className="text-xs text-gray-600 pixel-text">失败</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};