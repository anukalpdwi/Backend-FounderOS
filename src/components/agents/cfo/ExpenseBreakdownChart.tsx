import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { mockFinancials } from '@/config/mockData';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#6366f1', '#a855f7'];

const ExpenseBreakdownChart: React.FC = () => {
  const expensesData = React.useMemo(() => {
    const financials = mockFinancials[0]; // Get the first (or most recent) financial record
    return financials.expenses.map(expense => ({
      name: expense.category,
      value: expense.amount,
    }));
  }, [mockFinancials]);

  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white h-[350px] flex flex-col">
      <CardHeader>
        <CardTitle className="text-xl font-semibold">Expense Breakdown</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex justify-center items-center p-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={expensesData}
              cx="50%"
              cy="50%"
              labelLine={false}
              outerRadius={100}
              fill="#8884d8"
              dataKey="value"
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
            >
              {expensesData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

export default ExpenseBreakdownChart;