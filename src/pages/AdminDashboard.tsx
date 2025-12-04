import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "react-toastify";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "@/components/ui/tabs";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import BulkActions from "@/components/BulkActions";
import AdvancedFilters from "@/components/AdvancedFilters";
import {
  Loader2,
  TicketIcon,
  CheckCircle,
  Clock,
  Activity,
  TrendingUp,
  Sparkles,
} from "lucide-react";
import { Ticket } from "@/types/tickets";
import { generateAgentLoad, generateStatusCounts } from "@/utils/chartUtils";
import AgentLoadChart from "@/components/charts/AgentLoadChart";
import StatusChart from "@/components/charts/StatusChart";

const PAGE_SIZE = 6;

type KPIs = {
  totalTickets: number;
  activeTickets: number;
  closedTickets: number;
  avgResolutionTime: string;
};

export default function AdminDashboard() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [selectedTickets, setSelectedTickets] = useState<string[]>([]);
  const [filters, setFilters] = useState<any>({});
  const [kpis, setKpis] = useState<KPIs>({
    totalTickets: 0,
    activeTickets: 0,
    closedTickets: 0,
    avgResolutionTime: "0h",
  });

  // 🔹 Shared heartbeat animation
  const heartbeatAnimation = {
    animate: {
      boxShadow: [
        "0 0 0px rgba(0,0,0,0.2)",
        "0 0 20px rgba(139,92,246,0.35)",
        "0 0 0px rgba(0,0,0,0.2)",
      ],
    },
    transition: {
      duration: 4,
      repeat: Infinity,
      repeatType: "reverse" as const,
      ease: "easeInOut",
    },
  };

  // 🔹 Fetch tickets
  useEffect(() => {
    const fetchTickets = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(`/api/tickets?page=${page}&limit=${PAGE_SIZE}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          credentials: "include",
        });

        if (res.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          window.location.href = "/";
          return;
        }

        if (!res.ok) throw new Error("Failed to fetch tickets");
        const data = await res.json();

        // Normalize ticket status to match frontend expectations
        const normalizedTickets = (data.tickets || []).map((ticket: any) => ({
          ...ticket,
          status: ticket.status === "Open" ? "open" : 
                  ticket.status === "Pending" ? "in-progress" :
                  ticket.status === "Closed" ? "closed" :
                  ticket.status?.toLowerCase() || "open",
          assigned_to: ticket.assigned_to_name || ticket.assigned_to || "Unassigned",
        }));

        setTickets(normalizedTickets);
        // Calculate totalPages from total count
        const total = data.total || normalizedTickets.length;
        setTotalPages(Math.ceil(total / PAGE_SIZE) || 1);
      } catch (err) {
        console.error("Error fetching tickets:", err);
        toast.error("Unable to load tickets");
      } finally {
        setLoading(false);
      }
    };

    fetchTickets();
  }, [page]);

  // 🔹 Fetch KPIs
  useEffect(() => {
    const fetchKpis = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch("/api/admin/dashboard/kpis", {
          headers: { Authorization: `Bearer ${token}` },
          credentials: "include",
        });
        if (!res.ok) throw new Error("Failed to fetch KPIs");
        const data = await res.json();
        // Format avgResolutionTime with "h" suffix
        setKpis({
          ...data,
          avgResolutionTime: `${data.avgResolutionTime || 0}h`,
        });
      } catch (err) {
        console.error("Error fetching KPIs", err);
        toast.error("Failed to load dashboard statistics");
      }
    };
    fetchKpis();
  }, []);

  const filtered = tickets.filter((t) => {
    // Normalize ticket status for comparison - handle all possible formats
    const ticketStatus = String(t.status || "").toLowerCase().trim();
    
    // Map ticket status to normalized values
    let normalizedTicketStatus = "";
    if (ticketStatus === "open" || ticketStatus === "opened") {
      normalizedTicketStatus = "open";
    } else if (
      ticketStatus === "in-progress" || 
      ticketStatus === "in_progress" || 
      ticketStatus === "pending" ||
      ticketStatus === "in progress" ||
      ticketStatus === "inprogress"
    ) {
      normalizedTicketStatus = "in-progress";
    } else if (
      ticketStatus === "closed" || 
      ticketStatus === "close" ||
      ticketStatus === "resolved" ||
      ticketStatus === "completed"
    ) {
      normalizedTicketStatus = "closed";
    } else {
      // If status doesn't match known values, try to match directly
      normalizedTicketStatus = ticketStatus;
    }
    
    // Normalize tab status - handle "closed" tab specifically
    let normalizedTabStatus = "";
    if (activeTab === "all") {
      normalizedTabStatus = "all";
    } else if (activeTab === "in-progress" || activeTab === "in_progress") {
      normalizedTabStatus = "in-progress";
    } else if (activeTab === "closed") {
      normalizedTabStatus = "closed";
    } else {
      normalizedTabStatus = activeTab.toLowerCase().trim();
    }
    
    // Match logic: show all if "all" tab, otherwise match normalized statuses
    const statusMatch = normalizedTabStatus === "all" || normalizedTicketStatus === normalizedTabStatus;
    const searchMatch = !search || (t.subject?.toLowerCase() || "").includes(search.toLowerCase());
    
    return statusMatch && searchMatch;
  });

  const statusCounts = generateStatusCounts(tickets);
  const agentLoad = generateAgentLoad(tickets);
  
  // Debug: Log status counts to help troubleshoot
  console.log('📊 Status Counts:', statusCounts);
  console.log('🎫 Sample ticket statuses:', tickets.slice(0, 5).map(t => ({ id: t.id, status: t.status })));

  const statusColors: Record<string, string> = {
    open: "bg-green-100 text-green-700 border border-green-300 dark:bg-green-500/20 dark:text-green-400 dark:border-green-600",
    "in-progress":
      "bg-yellow-100 text-yellow-700 border border-yellow-300 dark:bg-yellow-500/20 dark:text-yellow-400 dark:border-yellow-600",
    closed:
      "bg-red-100 text-red-700 border border-red-300 dark:bg-red-500/20 dark:text-red-400 dark:border-red-600",
  };

  const kpiCards = [
    {
      label: "Total Tickets",
      value: kpis.totalTickets,
      icon: TicketIcon,
      gradient: "from-blue-500 via-indigo-600 to-purple-600",
      glowColor: "rgba(59, 130, 246, 0.5)",
      iconGradient: "from-blue-400 to-indigo-600",
      bgPattern: "radial-gradient(circle at 20% 50%, rgba(59, 130, 246, 0.1) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(139, 92, 246, 0.1) 0%, transparent 50%)",
      trend: "+12%",
    },
    {
      label: "Active Tickets",
      value: kpis.activeTickets,
      icon: Activity,
      gradient: "from-amber-500 via-orange-500 to-red-500",
      glowColor: "rgba(245, 158, 11, 0.5)",
      iconGradient: "from-amber-400 to-orange-600",
      bgPattern: "radial-gradient(circle at 20% 50%, rgba(245, 158, 11, 0.1) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(239, 68, 68, 0.1) 0%, transparent 50%)",
      trend: "+8%",
    },
    {
      label: "Closed Tickets",
      value: kpis.closedTickets,
      icon: CheckCircle,
      gradient: "from-emerald-500 via-teal-500 to-cyan-500",
      glowColor: "rgba(16, 185, 129, 0.5)",
      iconGradient: "from-emerald-400 to-teal-600",
      bgPattern: "radial-gradient(circle at 20% 50%, rgba(16, 185, 129, 0.1) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(6, 182, 212, 0.1) 0%, transparent 50%)",
      trend: "+15%",
    },
    {
      label: "Avg Resolution Time",
      value: kpis.avgResolutionTime,
      icon: Clock,
      gradient: "from-violet-500 via-purple-600 to-fuchsia-600",
      glowColor: "rgba(139, 92, 246, 0.5)",
      iconGradient: "from-violet-400 to-purple-600",
      bgPattern: "radial-gradient(circle at 20% 50%, rgba(139, 92, 246, 0.1) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(217, 70, 239, 0.1) 0%, transparent 50%)",
      trend: "-5%",
    },
  ];

  return (
    <div className="min-h-screen p-3 sm:p-4 md:p-6 space-y-4 sm:space-y-6 bg-gradient-to-br from-gray-50 via-white to-gray-100 text-gray-900 dark:from-gray-950 dark:via-gray-900 dark:to-gray-800 dark:text-white transition-colors duration-500 ease-in-out">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4">
        <motion.h2
          className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-blue-600 dark:from-purple-400 dark:to-blue-400 drop-shadow-lg"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          Admin Dashboard
        </motion.h2>
      </div>

      {/* KPI Cards - Ultra HD Corporate Design */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
        {kpiCards.map((kpi, idx) => {
          const IconComponent = kpi.icon;
          
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1, duration: 0.5 }}
              whileHover={{ 
                scale: 1.03,
                y: -8,
                transition: { duration: 0.2 }
              }}
              whileTap={{ scale: 0.98 }}
              className="group relative"
            >
              {/* Animated Gradient Border */}
              <div 
                className={`absolute inset-0 rounded-3xl bg-gradient-to-r ${kpi.gradient} opacity-75 group-hover:opacity-100 transition-opacity duration-300 blur-sm`}
                style={{
                  boxShadow: `0 0 30px ${kpi.glowColor}, 0 0 60px ${kpi.glowColor}`,
                }}
              />
              
              {/* Main Card Container */}
              <div 
                className={`relative rounded-3xl p-[3px] bg-gradient-to-r ${kpi.gradient}`}
              >
                {/* Inner Card with Glassmorphism */}
                <div
                  className="relative overflow-hidden rounded-2xl sm:rounded-3xl
                            bg-gradient-to-br from-white/95 via-white/90 to-gray-50/95
                            dark:from-gray-900/95 dark:via-gray-800/90 dark:to-gray-900/95
                            backdrop-blur-2xl
                            shadow-2xl
                            border border-white/20 dark:border-gray-700/30
                            p-4 sm:p-6 md:p-8
                            transition-all duration-500 ease-out
                            group-hover:shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)]"
                  style={{
                    backgroundImage: kpi.bgPattern,
                  }}
                >
                  {/* Animated Background Glow */}
                  <div 
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                    style={{
                      background: `radial-gradient(circle at 50% 50%, ${kpi.glowColor} 0%, transparent 70%)`,
                    }}
                  />

                  {/* Content Container */}
                  <div className="relative z-10">
                    {/* Header Row */}
                    <div className="flex items-start justify-between mb-6">
                  {/* Icon Container */}
                  <motion.div
                    whileHover={{ rotate: [0, -10, 10, -10, 0], scale: 1.1 }}
                    transition={{ duration: 0.5 }}
                    className={`relative flex h-12 w-12 sm:h-14 sm:w-14 md:h-16 md:w-16 items-center justify-center rounded-xl sm:rounded-2xl
                                  bg-gradient-to-br ${kpi.iconGradient}
                                  shadow-lg shadow-black/10 dark:shadow-black/30
                                  ring-2 sm:ring-4 ring-white/50 dark:ring-gray-700/30`}
                  >
                    <IconComponent className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 text-white drop-shadow-lg" />
                        {/* Sparkle Effect */}
                        <motion.div
                          animate={{ 
                            rotate: 360,
                            scale: [1, 1.2, 1],
                          }}
                          transition={{ 
                            duration: 3,
                            repeat: Infinity,
                            ease: "linear"
                          }}
                          className="absolute inset-0"
                        >
                          <Sparkles className="w-4 h-4 text-white/30 absolute top-1 right-1" />
                        </motion.div>
                      </motion.div>

                      {/* Trend Badge */}
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: idx * 0.1 + 0.3, type: "spring" }}
                        className={`flex items-center gap-1 px-3 py-1.5 rounded-full
                                  bg-gradient-to-r ${kpi.gradient}
                                  text-white text-xs font-bold
                                  shadow-lg`}
                      >
                        <TrendingUp className="w-3 h-3" />
                        <span>{kpi.trend}</span>
                      </motion.div>
                    </div>

                    {/* KPI Value */}
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 + 0.2 }}
                    >
                      <h2 
                        className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight mb-2 text-white
                                  drop-shadow-lg
                                  group-hover:scale-105 transition-transform duration-300"
                        style={{
                          textShadow: `0 2px 20px ${kpi.glowColor}, 0 4px 30px ${kpi.glowColor}`,
                        }}
                      >
                        {kpi.value}
                      </h2>
                    </motion.div>

                    {/* KPI Label */}
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: idx * 0.1 + 0.4 }}
                      className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-white/90
                               group-hover:text-white
                               transition-colors duration-300"
                      style={{
                        textShadow: `0 1px 5px rgba(0,0,0,0.3)`,
                      }}
                    >
                      {kpi.label}
                    </motion.p>

                    {/* Decorative Bottom Line */}
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: "100%" }}
                      transition={{ delay: idx * 0.1 + 0.5, duration: 0.8 }}
                      className={`mt-4 h-1 rounded-full bg-gradient-to-r ${kpi.gradient} opacity-50`}
                    />
                  </div>

                  {/* Shine Effect on Hover */}
                  <motion.div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                    style={{
                      background: "linear-gradient(135deg, transparent 30%, rgba(255,255,255,0.4) 50%, transparent 70%)",
                    }}
                    animate={{
                      x: ["-100%", "200%"],
                    }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      repeatDelay: 2,
                      ease: "easeInOut",
                    }}
                  />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <motion.div
          whileHover={{ scale: 1.02 }}
          {...heartbeatAnimation}
          className="bg-white/70 dark:bg-gray-900/70 backdrop-blur-2xl rounded-xl sm:rounded-2xl p-2 sm:p-4 shadow-lg hover:shadow-2xl hover:-translate-y-1 border border-gray-200/50 dark:border-gray-700/50 transition-all duration-300 ease-in-out overflow-hidden"
        >
          <StatusChart data={statusCounts} />
        </motion.div>
        <motion.div
          whileHover={{ scale: 1.02 }}
          {...heartbeatAnimation}
          className="bg-white/70 dark:bg-gray-900/70 backdrop-blur-2xl rounded-xl sm:rounded-2xl p-2 sm:p-4 shadow-lg hover:shadow-2xl hover:-translate-y-1 border border-gray-200/50 dark:border-gray-700/50 transition-all duration-300 ease-in-out overflow-hidden"
        >
          <AgentLoadChart data={agentLoad} />
        </motion.div>
      </div>

      {/* Ticket Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={(val) => {
          setActiveTab(val);
          setPage(1);
        }}
      >
      <TabsList className="flex flex-wrap gap-2 mt-4 sm:mt-6 mb-4 sm:mb-6">
        {["all", "open", "in-progress", "closed"].map((status) => {
          const statusConfig: Record<string, { gradient: string; icon: string }> = {
            all: { gradient: "from-indigo-500 via-purple-500 to-pink-500", icon: "📊" },
            open: { gradient: "from-emerald-500 via-green-500 to-teal-600", icon: "🟢" },
            "in-progress": { gradient: "from-amber-500 via-yellow-500 to-orange-600", icon: "🟡" },
            closed: { gradient: "from-slate-500 via-gray-500 to-slate-600", icon: "⚫" },
          };
          const config = statusConfig[status] || { gradient: "from-blue-500 to-blue-600", icon: "📋" };

          return (
            <motion.div 
              key={status} 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <TabsTrigger
                value={status}
                className={activeTab === status ? `bg-gradient-to-r ${config.gradient} shadow-lg` : ""}
              >
                <span className="mr-2">{config.icon}</span>
                {status.replace("-", " ").replace(/\b\w/g, (c) => c.toUpperCase())}
              </TabsTrigger>
            </motion.div>
          );
        })}
      </TabsList>
        <TabsContent value={activeTab}>
          <div className="space-y-4 mt-6">
            {/* Search */}
            <Input
              placeholder="🔍 Search tickets..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full sm:max-w-sm bg-gray-100/80 border-gray-300/50 text-gray-900
               placeholder:text-gray-500 dark:bg-gray-800/70 dark:border-gray-700/50
                dark:text-white dark:placeholder:text-gray-400 rounded-xl hover:shadow-md transition-all duration-300 ease-in-out"
            />

            {/* Tickets */}
            {loading ? (
              <div className="flex items-center justify-center p-8">
                <Loader2 className="animate-spin h-6 w-6 text-gray-400" />
              </div>
            ) : filtered.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 text-sm">
                No tickets found.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
                {filtered.map((ticket) => (
                  <motion.div 
                    key={ticket.id} 
                    whileHover={{ scale: 1.02, y: -2 }} 
                    className="h-full"
                    onClick={() => {
                      const ticketId = String(ticket.id);
                      setSelectedTickets(prev =>
                        prev.includes(ticketId)
                          ? prev.filter(id => id !== ticketId)
                          : [...prev, ticketId]
                      );
                    }}
                  >
                    <Card className={`h-full bg-white/70 dark:bg-gray-900/70 border
                   border-gray-200/50 dark:border-gray-700/50 backdrop-blur-2xl shadow-lg hover:shadow-2xl hover:scale-[1.02] hover:-translate-y-1 transition-all duration-300 ease-in-out rounded-xl sm:rounded-2xl cursor-pointer
                   ${selectedTickets.includes(String(ticket.id)) ? 'ring-2 ring-blue-500 bg-blue-50 dark:bg-blue-900/20' : ''}`}>
                      <CardHeader className="p-4 sm:p-6 flex flex-row items-start justify-between">
                        <CardTitle className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white line-clamp-2 flex-1">
                          {ticket.subject}
                        </CardTitle>
                        <input
                          type="checkbox"
                          checked={selectedTickets.includes(String(ticket.id))}
                          onChange={(e) => {
                            e.stopPropagation();
                            const ticketId = String(ticket.id);
                            setSelectedTickets(prev =>
                              prev.includes(ticketId)
                                ? prev.filter(id => id !== ticketId)
                                : [...prev, ticketId]
                            );
                          }}
                          className="w-4 h-4 text-blue-600 rounded ml-2"
                        />
                      </CardHeader>
                      <CardContent className="space-y-2 sm:space-y-3 text-xs sm:text-sm text-gray-700 dark:text-gray-300 p-4 sm:p-6 pt-0">
                        <div className="flex justify-between">
                          <span>Status:</span>
                          <Badge className={statusColors[ticket.status]}>
                            {ticket.status}
                          </Badge>
                        </div>
                        <div className="flex justify-between">
                          <span>Priority:</span>
                          <Badge variant="outline">{ticket.priority}</Badge>
                        </div>
                        <div className="flex justify-between">
                          <span>Assigned:</span>
                          <span>{ticket.assigned_to_name || ticket.assigned_to || "Unassigned"}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Created:</span>
                          <span>
                            {new Date(ticket.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}

            {/* Pagination */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-3 sm:gap-0 pt-4">
              <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                Page {page} of {totalPages}
              </span>
              <div className="flex gap-2 w-full sm:w-auto">
                <motion.div {...heartbeatAnimation}>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page === 1}
                    onClick={() => setPage((prev) => prev - 1)}
                    className="bg-gray-100/80 border-gray-300/50 text-gray-700 hover:bg-gradient-to-r hover:from-purple-500 hover:to-blue-500 hover:text-white dark:bg-gray-800/70 dark:border-gray-700/50 dark:text-gray-300 dark:hover:from-purple-400 dark:hover:to-blue-400 hover:shadow-xl hover:scale-105 transition-all duration-300 ease-in-out"
                  >
                    Previous
                  </Button>
                </motion.div>
                <motion.div {...heartbeatAnimation}>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page === totalPages}
                    onClick={() => setPage((prev) => prev + 1)}
                    className="bg-gray-100/80 border-gray-300/50 text-gray-700 hover:bg-gradient-to-r hover:from-purple-500 hover:to-blue-500 hover:text-white dark:bg-gray-800/70 dark:border-gray-700/50 dark:text-gray-300 dark:hover:from-purple-400 dark:hover:to-blue-400 hover:shadow-xl hover:scale-105 transition-all duration-300 ease-in-out"
                  >
                    Next
                  </Button>
                </motion.div>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <BulkActions
        selectedTickets={selectedTickets}
        onBulkAction={async (action, ticketIds) => {
          const token = localStorage.getItem('token');
          if (!token) {
            toast.error('Authentication required');
            return;
          }
          // Implement bulk actions
          toast.info(`Bulk ${action} for ${ticketIds.length} tickets - to be implemented`);
          setSelectedTickets([]);
        }}
        onClearSelection={() => setSelectedTickets([])}
      />
    </div>
  );
}
