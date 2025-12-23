import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from '../../../utils/supabase/info';

// 创建 Supabase 客户端
const supabaseUrl = `https://${projectId}.supabase.co`;
const supabase = createClient(supabaseUrl, publicAnonKey);

interface Calculation {
  id: number;
  a: number;
  b: number;
  result: number;
  created_at: string;
}

interface HistoryProps {
  onBack: () => void;
}

export default function History({ onBack }: HistoryProps) {
  const [calculations, setCalculations] = useState<Calculation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('calculations')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Supabase error:', error);
        setError('Failed to load history');
      } else {
        setCalculations(data || []);
      }
    } catch (err) {
      console.error('Error:', err);
      setError('Failed to load history');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col p-4">
      <div className="w-full max-w-2xl mx-auto">
        {/* 头部 */}
        <div className="mb-6 flex items-center justify-between">
          <button
            onClick={onBack}
            className="px-4 py-2 text-blue-600 hover:text-blue-800 font-medium transition-colors"
          >
            ← 返回计算器
          </button>
          <h1 className="text-2xl font-bold text-gray-800">
            计算历史记录
          </h1>
          <div className="w-24"></div> {/* 占位元素保持标题居中 */}
        </div>

        {/* 历史记录列表 */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-gray-500">
              加载中...
            </div>
          ) : error ? (
            <div className="p-12 text-center text-red-600">
              {error}
            </div>
          ) : calculations.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              暂无历史记录
            </div>
          ) : (
            <div className="max-h-[70vh] overflow-y-auto">
              {/* 表头 */}
              <div className="sticky top-0 bg-gray-100 border-b border-gray-200 px-6 py-4 grid grid-cols-5 gap-4 font-semibold text-gray-700">
                <div className="text-center">A</div>
                <div className="text-center">+</div>
                <div className="text-center">B</div>
                <div className="text-center">=</div>
                <div className="text-center">时间</div>
              </div>

              {/* 记录列表 */}
              {calculations.map((calc) => (
                <div
                  key={calc.id}
                  className="px-6 py-4 grid grid-cols-5 gap-4 border-b border-gray-100 hover:bg-gray-50 transition-colors"
                >
                  <div className="text-center text-gray-800 font-medium">
                    {calc.a}
                  </div>
                  <div className="text-center text-gray-600">+</div>
                  <div className="text-center text-gray-800 font-medium">
                    {calc.b}
                  </div>
                  <div className="text-center text-gray-600">=</div>
                  <div className="flex flex-col items-center">
                    <div className="text-blue-600 font-bold">
                      {calc.result}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {formatDate(calc.created_at)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 底部统计 */}
          {calculations.length > 0 && (
            <div className="bg-gray-50 px-6 py-3 border-t border-gray-200 text-sm text-gray-600 text-center">
              共 {calculations.length} 条记录
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
