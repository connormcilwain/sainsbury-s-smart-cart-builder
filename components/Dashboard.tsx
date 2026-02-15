import React, { useMemo } from 'react';
import { Order, ShoppingItem } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { TrendingUp, ShoppingBag, Calendar, PoundSterling } from 'lucide-react';

interface DashboardProps {
  orders: Order[];
}

const COLORS = ['#ea580c', '#f97316', '#fb923c', '#fdba74', '#fed7aa', '#94a3b8', '#64748b', '#475569'];

export const Dashboard: React.FC<DashboardProps> = ({ orders }) => {
  // Calculate Totals
  const totalSpend = useMemo(() => orders.reduce((sum, order) => sum + (order.total || 0), 0), [orders]);
  const totalItems = useMemo(() => orders.reduce((sum, order) => sum + order.items.length, 0), [orders]);

  // Data for Category Pie Chart
  const categoryData = useMemo(() => {
    const categories: Record<string, number> = {};
    orders.forEach(order => {
      order.items.forEach(item => {
        const cost = item.price || 0;
        categories[item.category] = (categories[item.category] || 0) + cost;
      });
    });
    return Object.entries(categories)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6); // Top 6
  }, [orders]);

  // Data for Monthly Spend Bar Chart
  const trendData = useMemo(() => {
    const months: Record<string, number> = {};
    
    // Sort orders by date first to ensure timeline order
    const sortedOrders = [...orders].sort((a, b) => a.date.localeCompare(b.date));

    sortedOrders.forEach(order => {
      if (!order.date) return;
      
      // Handle "YYYY-MM-DD" manually to avoid UTC conversion issues
      const [year, month] = order.date.split('-'); 
      if (!year || !month) return;
      
      // Construct date object using local time components (Month is 0-indexed in JS Date)
      const dateObj = new Date(parseInt(year), parseInt(month) - 1, 1);
      const key = dateObj.toLocaleString('default', { month: 'short', year: '2-digit' });
      
      months[key] = (months[key] || 0) + (order.total || 0);
    });
    return Object.entries(months).map(([name, amount]) => ({ name, amount }));
  }, [orders]);

  // Top Items
  const topItems = useMemo(() => {
    const itemCounts: Record<string, number> = {};
    orders.forEach(order => {
      order.items.forEach(item => {
        itemCounts[item.name] = (itemCounts[item.name] || 0) + 1;
      });
    });
    return Object.entries(itemCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({ name, count }));
  }, [orders]);

  if (orders.length === 0) {
    return (
      <div className="text-center py-20 bg-white rounded-xl border border-slate-200 mt-8 mx-4">
        <TrendingUp className="w-12 h-12 text-slate-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-slate-900">No Insights Yet</h3>
        <p className="text-slate-500">Upload receipts to see your spending trends and favorite items.</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 mt-8 pb-20">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 text-slate-500 mb-2">
            <div className="p-2 bg-orange-100 rounded-lg">
              <PoundSterling className="w-4 h-4 text-orange-600" />
            </div>
            <span className="text-sm font-medium">Total Spend</span>
          </div>
          <p className="text-2xl font-bold text-slate-900">£{totalSpend.toFixed(2)}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 text-slate-500 mb-2">
            <div className="p-2 bg-blue-100 rounded-lg">
              <ShoppingBag className="w-4 h-4 text-blue-600" />
            </div>
            <span className="text-sm font-medium">Total Orders</span>
          </div>
          <p className="text-2xl font-bold text-slate-900">{orders.length}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 text-slate-500 mb-2">
            <div className="p-2 bg-emerald-100 rounded-lg">
              <ShoppingBag className="w-4 h-4 text-emerald-600" />
            </div>
            <span className="text-sm font-medium">Total Items</span>
          </div>
          <p className="text-2xl font-bold text-slate-900">{totalItems}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 text-slate-500 mb-2">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Calendar className="w-4 h-4 text-purple-600" />
            </div>
            <span className="text-sm font-medium">Avg. Order</span>
          </div>
          <p className="text-2xl font-bold text-slate-900">£{(totalSpend / (orders.length || 1)).toFixed(2)}</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid md:grid-cols-2 gap-8 mb-8">
        {/* Spending Trend */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-semibold text-slate-900 mb-6">Spending Trend</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trendData}>
                <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `£${val}`} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="amount" fill="#ea580c" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Categories */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-semibold text-slate-900 mb-6">Top Categories by Spend</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => `£${value.toFixed(2)}`} />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top Items Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="font-semibold text-slate-900">Most Frequent Items</h3>
        </div>
        <div className="divide-y divide-slate-100">
          {topItems.map((item, idx) => (
            <div key={idx} className="px-6 py-3 flex items-center justify-between">
              <span className="text-slate-700">{item.name}</span>
              <span className="text-sm font-medium bg-slate-100 text-slate-600 px-2 py-1 rounded-md">
                Bought {item.count} times
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};