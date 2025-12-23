import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from '../../utils/supabase/info';
import History from './components/History';

// 从 Figma Make 自动生成的配置文件获取 Supabase 信息
const supabaseUrl = `https://${projectId}.supabase.co`;
const supabaseAnonKey = publicAnonKey;

// 创建 Supabase 客户端
const supabase = createClient(supabaseUrl, supabaseAnonKey);

export default function App() {
  const [inputA, setInputA] = useState('');
  const [inputB, setInputB] = useState('');
  const [result, setResult] = useState('');
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [currentPage, setCurrentPage] = useState<'calculator' | 'history'>('calculator');

  // 如果在历史记录页面，显示历史记录组件
  if (currentPage === 'history') {
    return <History onBack={() => setCurrentPage('calculator')} />;
  }

  // 验证输入是否为有效数字
  const isValidNumber = (value: string) => {
    if (value === '') return false;
    return !isNaN(Number(value));
  };

  const isFormValid = isValidNumber(inputA) && isValidNumber(inputB);

  const handleCalculate = async () => {
    // 计算结果
    const a = Number(inputA);
    const b = Number(inputB);
    const sum = a + b;
    setResult(sum.toString());

    // 保存到 Supabase
    setStatus('saving');
    setErrorMessage('');

    try {
      const { error } = await supabase
        .from('calculations')
        .insert([
          {
            a: a,
            b: b,
            result: sum,
            created_at: new Date().toISOString()
          }
        ]);

      if (error) {
        console.error('Supabase error:', error);
        setStatus('error');
        setErrorMessage('Save failed');
      } else {
        setStatus('saved');
        // 3 秒后重置状态
        setTimeout(() => {
          setStatus('idle');
        }, 3000);
      }
    } catch (err) {
      console.error('Error:', err);
      setStatus('error');
      setErrorMessage('Save failed');
    }
  };

  // 获取按钮文本
  const getButtonText = () => {
    switch (status) {
      case 'saving':
        return 'Saving…';
      case 'saved':
        return 'Saved ✓';
      case 'error':
        return 'Calculate & Save';
      default:
        return 'Calculate & Save';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-8 text-gray-800">
          加法计算器
        </h1>

        {/* 计算器表单 */}
        <div className="space-y-6">
          {/* 输入和结果行 */}
          <div className="flex items-center gap-3">
            <input
              type="number"
              value={inputA}
              onChange={(e) => setInputA(e.target.value)}
              placeholder="数字 A"
              className="w-28 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <span className="text-2xl text-gray-600">+</span>
            <input
              type="number"
              value={inputB}
              onChange={(e) => setInputB(e.target.value)}
              placeholder="数字 B"
              className="w-28 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <span className="text-2xl text-gray-600">=</span>
            <input
              type="text"
              value={result}
              readOnly
              placeholder="结果"
              className="w-28 px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-700"
            />
          </div>

          {/* 错误提示 */}
          {!isFormValid && (inputA !== '' || inputB !== '') && (
            <div className="text-sm text-amber-600 text-center">
              Please enter valid numbers.
            </div>
          )}

          {/* 错误信息 */}
          {status === 'error' && (
            <div className="text-sm text-red-600 text-center">
              {errorMessage}
            </div>
          )}

          {/* 成功信息 */}
          {status === 'saved' && (
            <div className="text-sm text-green-600 text-center">
              Saved
            </div>
          )}

          {/* 计算按钮 */}
          <button
            onClick={handleCalculate}
            disabled={!isFormValid || status === 'saving'}
            className={`w-full py-3 px-4 rounded-lg font-medium transition-all ${
              isFormValid && status !== 'saving'
                ? 'bg-blue-500 hover:bg-blue-600 text-white cursor-pointer'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            {getButtonText()}
          </button>

          {/* 查看历史记录按钮 */}
          <button
            onClick={() => setCurrentPage('history')}
            className="w-full py-3 px-4 rounded-lg font-medium bg-white border-2 border-blue-500 text-blue-500 hover:bg-blue-50 transition-all cursor-pointer"
          >
            📊 查看历史记录
          </button>
        </div>
      </div>
    </div>
  );
}