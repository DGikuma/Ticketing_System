import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { useEffect, useState } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { motion, AnimatePresence } from 'framer-motion';
import { CalendarDays, Building2, PieChart as PieIcon, Users, Download, FileSpreadsheet, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'react-toastify';

const COLORS = ['#ef4444', '#f59e0b', '#10b981']; // High, Medium, Low

const TABS = [
  { key: 'summary', label: 'Date Range', icon: CalendarDays, color: 'text-blue-500' },
  { key: 'dept', label: 'Departments', icon: Building2, color: 'text-emerald-500' },
  { key: 'priority', label: 'Priorities', icon: PieIcon, color: 'text-yellow-500' },
  { key: 'agents', label: 'Agents', icon: Users, color: 'text-purple-500' },
];

export default function ReportsDashboard() {
  const [activeTab, setActiveTab] = useState('summary');
  const [startDate, setStartDate] = useState(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)); // 30 days ago
  const [endDate, setEndDate] = useState(new Date());
  const [loading, setLoading] = useState(false);
  
  // Report data
  const [summaryData, setSummaryData] = useState<any[]>([]);
  const [deptData, setDeptData] = useState<any[]>([]);
  const [priorityData, setPriorityData] = useState<any[]>([]);
  const [agentData, setAgentData] = useState<any[]>([]);

  // Load saved tab preference
  useEffect(() => {
    const savedTab = localStorage.getItem('reports-active-tab');
    if (savedTab) setActiveTab(savedTab);
  }, []);

  useEffect(() => {
    localStorage.setItem('reports-active-tab', activeTab);
  }, [activeTab]);

  // Fetch report data when dates change
  useEffect(() => {
    fetchReportData();
  }, [startDate, endDate, activeTab]);

  const fetchReportData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Not authenticated');
        return;
      }

      const startDateStr = startDate.toISOString().split('T')[0];
      const endDateStr = endDate.toISOString().split('T')[0];

      // Fetch data based on active tab
      if (activeTab === 'summary') {
        const res = await fetch(
          `/api/admin/reports/date-range?startDate=${startDateStr}&endDate=${endDateStr}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        const data = await res.json();
        setSummaryData(data.map((item: any) => ({
          name: new Date(item.date).toLocaleDateString('en-US', { weekday: 'short' }),
          tickets: parseInt(item.tickets) || 0,
          closed: parseInt(item.closed) || 0,
          active: parseInt(item.active) || 0,
        })));
      } else if (activeTab === 'dept') {
        const res = await fetch(
          `/api/admin/reports/departments?startDate=${startDateStr}&endDate=${endDateStr}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        const data = await res.json();
        setDeptData(data);
      } else if (activeTab === 'priority') {
        const res = await fetch(
          `/api/admin/reports/priorities?startDate=${startDateStr}&endDate=${endDateStr}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        const data = await res.json();
        setPriorityData(data);
      } else if (activeTab === 'agents') {
        const res = await fetch(
          `/api/admin/reports/agents?startDate=${startDateStr}&endDate=${endDateStr}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        const data = await res.json();
        setAgentData(data);
      }
    } catch (error: any) {
      console.error('Error fetching report data:', error);
      toast.error('Failed to load report data');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (format: 'excel' | 'pdf') => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Not authenticated');
        return;
      }

      const startDateStr = startDate.toISOString().split('T')[0];
      const endDateStr = endDate.toISOString().split('T')[0];

      const url = `/api/admin/reports/export/${format}?startDate=${startDateStr}&endDate=${endDateStr}`;
      
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        throw new Error('Export failed');
      }

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `ticket-report-${startDateStr}-to-${endDateStr}.${format === 'excel' ? 'xlsx' : 'pdf'}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);

      toast.success(`Report exported successfully as ${format.toUpperCase()}`);
    } catch (error: any) {
      console.error('Export error:', error);
      toast.error(`Failed to export ${format.toUpperCase()}`);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-3xl font-bold">📊 Reports Dashboard</h2>
        <div className="flex gap-2">
          <Button
            onClick={() => handleExport('excel')}
            variant="outline"
            className="flex items-center gap-2"
            disabled={loading}
          >
            <FileSpreadsheet className="w-4 h-4" />
            Export Excel
          </Button>
          <Button
            onClick={() => handleExport('pdf')}
            variant="outline"
            className="flex items-center gap-2"
            disabled={loading}
          >
            <FileText className="w-4 h-4" />
            Export PDF
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-600 dark:text-gray-300">From:</span>
          <DatePicker
            selected={startDate}
            onChange={(date: Date) => setStartDate(date)}
            className="border px-2 py-1 rounded-md text-sm dark:bg-gray-800 dark:text-white"
            maxDate={endDate}
          />
          <span className="text-sm font-medium text-gray-600 dark:text-gray-300">To:</span>
          <DatePicker
            selected={endDate}
            onChange={(date: Date) => setEndDate(date)}
            className="border px-2 py-1 rounded-md text-sm dark:bg-gray-800 dark:text-white"
            minDate={startDate}
            maxDate={new Date()}
          />
        </div>
      </div>

      {loading && (
        <div className="text-center py-8">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 dark:border-white"></div>
          <p className="mt-2 text-gray-600 dark:text-gray-400">Loading report data...</p>
        </div>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <div className="relative flex gap-2 bg-neutral-100 dark:bg-neutral-800 p-2 rounded-xl shadow-inner mb-6">
          {TABS.map(({ key, label, icon: Icon, color }) => {
            const isActive = activeTab === key;
            return (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`group relative z-10 flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-all duration-300 ${
                  isActive
                    ? 'bg-white dark:bg-neutral-900 shadow text-black dark:text-white'
                    : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-white'
                }`}
              >
                <Icon
                  className={`w-5 h-5 transition-colors duration-300 ${
                    isActive ? color : 'text-gray-400'
                  }`}
                />
                {label}
                {isActive && (
                  <motion.div
                    layoutId="tabHighlight"
                    className="absolute inset-0 rounded-lg bg-white dark:bg-neutral-900 shadow-md z-[-1]"
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                  />
                )}
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'summary' && !loading && (
            <TabsContent value="summary" asChild>
              <motion.div
                key="summary"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.4 }}
              >
                <Card>
                  <CardHeader><CardTitle>📈 Tickets Over Time</CardTitle></CardHeader>
                  <CardContent>
                    {summaryData.length > 0 ? (
                      <>
                        <ResponsiveContainer width="100%" height={300}>
                          <LineChart data={summaryData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip content={<CustomTooltip />} />
                            <Line type="monotone" dataKey="tickets" stroke="#3b82f6" strokeWidth={3} name="Total Tickets" />
                            <Line type="monotone" dataKey="closed" stroke="#10b981" strokeWidth={2} name="Closed" />
                            <Line type="monotone" dataKey="active" stroke="#f59e0b" strokeWidth={2} name="Active" />
                            <Legend />
                          </LineChart>
                        </ResponsiveContainer>
                        <Insight text={`Total tickets in period: ${summaryData.reduce((sum, d) => sum + d.tickets, 0)}. Peak day: ${summaryData.reduce((max, d) => d.tickets > max.tickets ? d : max, summaryData[0])?.name || 'N/A'}`} />
                      </>
                    ) : (
                      <p className="text-center py-8 text-gray-500">No data available for selected date range</p>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>
          )}

          {activeTab === 'dept' && !loading && (
            <TabsContent value="dept" asChild>
              <motion.div
                key="dept"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.4 }}
              >
                <Card>
                  <CardHeader><CardTitle>🏢 Tickets by Department</CardTitle></CardHeader>
                  <CardContent>
                    {deptData.length > 0 ? (
                      <>
                        <ResponsiveContainer width="100%" height={300}>
                          <BarChart data={deptData.map(d => ({ department: d.department, tickets: d.tickets }))}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="department" angle={-45} textAnchor="end" height={100} />
                            <YAxis />
                            <Tooltip content={<CustomTooltip />} />
                            <Bar dataKey="tickets" fill="#10b981" />
                          </BarChart>
                        </ResponsiveContainer>
                        <Insight text={`Top department: ${deptData[0]?.department || 'N/A'} with ${deptData[0]?.tickets || 0} tickets`} />
                      </>
                    ) : (
                      <p className="text-center py-8 text-gray-500">No data available for selected date range</p>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>
          )}

          {activeTab === 'priority' && !loading && (
            <TabsContent value="priority" asChild>
              <motion.div
                key="priority"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.4 }}
              >
                <Card>
                  <CardHeader><CardTitle>🥧 Tickets by Priority</CardTitle></CardHeader>
                  <CardContent>
                    {priorityData.length > 0 ? (
                      <>
                        <ResponsiveContainer width="100%" height={300}>
                          <PieChart>
                            <Pie
                              dataKey="count"
                              data={priorityData}
                              cx="50%"
                              cy="50%"
                              outerRadius={100}
                              label={({ priority, count }) => `${priority}: ${count}`}
                            >
                              {priorityData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip content={<CustomTooltip />} />
                            <Legend />
                          </PieChart>
                        </ResponsiveContainer>
                        <Insight text={`Total: ${priorityData.reduce((sum, p) => sum + parseInt(p.count), 0)} tickets. High priority tickets need immediate attention.`} />
                      </>
                    ) : (
                      <p className="text-center py-8 text-gray-500">No data available for selected date range</p>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>
          )}

          {activeTab === 'agents' && !loading && (
            <TabsContent value="agents" asChild>
              <motion.div
                key="agents"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.4 }}
              >
                <Card>
                  <CardHeader><CardTitle>👥 Agent Ticket Volume</CardTitle></CardHeader>
                  <CardContent>
                    {agentData.length > 0 ? (
                      <>
                        <ResponsiveContainer width="100%" height={300}>
                          <BarChart data={agentData.slice(0, 10)}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                            <YAxis />
                            <Tooltip content={<CustomTooltip />} />
                            <Bar dataKey="tickets" fill="#6366f1" />
                          </BarChart>
                        </ResponsiveContainer>
                        <Insight text={`Top performer: ${agentData[0]?.name || 'N/A'} with ${agentData[0]?.tickets || 0} tickets. Average resolution time: ${agentData[0]?.avg_resolution_hours ? agentData[0].avg_resolution_hours.toFixed(2) : 'N/A'} hours`} />
                      </>
                    ) : (
                      <p className="text-center py-8 text-gray-500">No data available for selected date range</p>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>
          )}
        </AnimatePresence>
      </Tabs>
    </div>
  );
}

// 🧠 AI Insight Component
const Insight = ({ text }: { text: string }) => (
  <p className="mt-4 text-sm italic text-gray-600 dark:text-gray-400">💡 Insight: {text}</p>
);

// 💡 Custom Tooltip
const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-white dark:bg-neutral-800 p-3 rounded shadow text-sm border dark:border-neutral-700">
      <p className="font-semibold">{label}</p>
      {payload.map((item: any, index: number) => (
        <p key={index} style={{ color: item.color }}>
          {item.name || item.dataKey}: {item.value}
        </p>
      ))}
    </div>
  );
};
