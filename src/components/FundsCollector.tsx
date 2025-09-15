import React, { useState, useCallback } from 'react';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { WalletDisconnectButton, WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { 
  PublicKey, 
  Keypair, 
  SystemProgram, 
  Transaction, 
  LAMPORTS_PER_SOL,
  Connection
} from '@solana/web3.js';
import { PrivateKeyInput } from './PrivateKeyInput';
import { ProgressDisplay } from './ProgressDisplay';
import { AddressInput } from './AddressInput';

interface TransactionProgress {
  address: string;
  status: 'pending' | 'processing' | 'success' | 'error';
  balance?: number;
  signature?: string;
  error?: string;
}

export const FundsCollector: React.FC = () => {
  const { publicKey, connected, wallet } = useWallet();
  const { connection } = useConnection();
  
  const [privateKeys, setPrivateKeys] = useState<string>('');
  const [receiverAddress, setReceiverAddress] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState<TransactionProgress[]>([]);
  const [useConnectedWallet, setUseConnectedWallet] = useState(true);

  // 解析私钥列表
  const parsePrivateKeys = useCallback((input: string): string[] => {
    return input
      .split('\n')
      .map(key => key.trim())
      .filter(key => key.length > 0);
  }, []);

  // 验证地址格式
  const validateAddress = useCallback((address: string): boolean => {
    try {
      new PublicKey(address);
      return true;
    } catch {
      return false;
    }
  }, []);

  // 获取账户余额
  const getBalance = async (publicKey: PublicKey): Promise<number> => {
    try {
      const balance = await connection.getBalance(publicKey);
      return balance / LAMPORTS_PER_SOL;
    } catch (error) {
      console.error('获取余额失败:', error);
      return 0;
    }
  };

  // 执行资金归集
  const collectFunds = async () => {
    if (!receiverAddress && !publicKey) {
      alert('请连接钱包或输入接收地址');
      return;
    }

    if (!privateKeys.trim()) {
      alert('请输入私钥列表');
      return;
    }

    const keys = parsePrivateKeys(privateKeys);
    if (keys.length === 0) {
      alert('没有找到有效的私钥');
      return;
    }

    // 确定接收地址
    const targetAddress = useConnectedWallet && publicKey ? publicKey.toString() : receiverAddress;
    
    if (!validateAddress(targetAddress)) {
      alert('接收地址格式无效');
      return;
    }

    setIsProcessing(true);
    setProgress([]);

    const targetPublicKey = new PublicKey(targetAddress);
    const progressArray: TransactionProgress[] = [];

    // 初始化进度显示
    for (let i = 0; i < keys.length; i++) {
      try {
        const keypair = Keypair.fromSecretKey(
          new Uint8Array(JSON.parse(`[${keys[i]}]`))
        );
        progressArray.push({
          address: keypair.publicKey.toString(),
          status: 'pending'
        });
      } catch {
        progressArray.push({
          address: `无效私钥 ${i + 1}`,
          status: 'error',
          error: '私钥格式无效'
        });
      }
    }
    
    setProgress([...progressArray]);

    // 逐个处理转账
    for (let i = 0; i < keys.length; i++) {
      try {
        const keypair = Keypair.fromSecretKey(
          new Uint8Array(JSON.parse(`[${keys[i]}]`))
        );
        
        // 更新状态为处理中
        progressArray[i].status = 'processing';
        setProgress([...progressArray]);

        // 获取余额
        const balance = await getBalance(keypair.publicKey);
        progressArray[i].balance = balance;
        setProgress([...progressArray]);

        if (balance <= 0.001) { // 保留少量SOL作为手续费
          progressArray[i].status = 'error';
          progressArray[i].error = '余额不足(需要至少0.001 SOL作为手续费)';
          setProgress([...progressArray]);
          continue;
        }

        // 计算转账金额（保留0.001 SOL作为手续费）
        const transferAmount = Math.floor((balance - 0.001) * LAMPORTS_PER_SOL);
        
        if (transferAmount <= 0) {
          progressArray[i].status = 'error';
          progressArray[i].error = '转账金额太小';
          setProgress([...progressArray]);
          continue;
        }

        // 创建转账交易
        const transaction = new Transaction().add(
          SystemProgram.transfer({
            fromPubkey: keypair.publicKey,
            toPubkey: targetPublicKey,
            lamports: transferAmount,
          })
        );

        // 获取最新的区块哈希
        const { blockhash } = await connection.getLatestBlockhash();
        transaction.recentBlockhash = blockhash;
        transaction.feePayer = keypair.publicKey;

        // 签名并发送交易
        transaction.sign(keypair);
        const signature = await connection.sendRawTransaction(transaction.serialize());
        
        // 确认交易
        await connection.confirmTransaction(signature, 'confirmed');
        
        progressArray[i].status = 'success';
        progressArray[i].signature = signature;
        setProgress([...progressArray]);
        
      } catch (error: any) {
        console.error(`处理私钥 ${i + 1} 时出错:`, error);
        progressArray[i].status = 'error';
        progressArray[i].error = error?.message || '转账失败';
        setProgress([...progressArray]);
      }

      // 添加延迟避免速率限制
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    setIsProcessing(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white to-gray-50">
      {/* 像素风格装饰背景 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="pixel-dots absolute top-10 left-10"></div>
        <div className="pixel-dots absolute top-20 right-20"></div>
        <div className="pixel-dots absolute bottom-20 left-20"></div>
      </div>
      
      <div className="relative z-10 container mx-auto px-4 py-8">
        {/* 标题 */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-4 pixel-title">
            🪙 Solana 资金归集工具
          </h1>
          <p className="text-gray-600 pixel-text">
            安全地将多个账户的资金转移到指定钱包
          </p>
        </div>

        {/* 钱包连接区域 */}
        <div className="max-w-2xl mx-auto mb-8">
          <div className="bg-white rounded-2xl shadow-neumorphism p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4 pixel-subtitle">
              💼 钱包连接
            </h2>
            
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-center">
              {!connected ? (
                <WalletMultiButton className="pixel-button-primary" />
              ) : (
                <div className="flex flex-col sm:flex-row gap-4 items-center">
                  <div className="text-center">
                    <p className="text-sm text-gray-600 pixel-text">已连接钱包:</p>
                    <p className="font-mono text-sm text-gray-800 break-all">
                      {publicKey?.toString().slice(0, 8)}...{publicKey?.toString().slice(-8)}
                    </p>
                  </div>
                  <WalletDisconnectButton className="pixel-button-secondary" />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 接收地址设置 */}
        <div className="max-w-2xl mx-auto mb-8">
          <AddressInput
            receiverAddress={receiverAddress}
            setReceiverAddress={setReceiverAddress}
            useConnectedWallet={useConnectedWallet}
            setUseConnectedWallet={setUseConnectedWallet}
            connectedAddress={publicKey?.toString() || ''}
            connected={connected}
          />
        </div>

        {/* 私钥输入区域 */}
        <div className="max-w-2xl mx-auto mb-8">
          <PrivateKeyInput 
            privateKeys={privateKeys}
            setPrivateKeys={setPrivateKeys}
          />
        </div>

        {/* 操作按钮 */}
        <div className="max-w-2xl mx-auto mb-8">
          <div className="bg-white rounded-2xl shadow-neumorphism p-6">
            <button
              onClick={collectFunds}
              disabled={isProcessing}
              className={`w-full py-4 px-6 rounded-xl font-semibold text-white transition-all duration-200 ${
                isProcessing
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-red-500 hover:bg-red-600 active:bg-red-700 shadow-neumorphism-button hover:shadow-neumorphism-button-hover'
              } pixel-button-large`}
            >
              {isProcessing ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="pixel-spinner"></div>
                  正在处理资金归集...
                </div>
              ) : (
                '🚀 开始资金归集'
              )}
            </button>
          </div>
        </div>

        {/* 进度显示区域 */}
        {progress.length > 0 && (
          <div className="max-w-4xl mx-auto">
            <ProgressDisplay progress={progress} />
          </div>
        )}
      </div>
    </div>
  );
};