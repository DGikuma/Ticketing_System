import React, { useEffect, useState } from "react";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, CheckSquare } from "lucide-react";
import { Ticket } from "@/types/tickets";
import { toast } from "react-toastify";
import BulkActions from "@/components/BulkActions";
import AdvancedFilters from "@/components/AdvancedFilters";


const PAGE_SIZE = 5;

const SupportDashboard = () => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [activeTab, setActiveTab] = useState("open");
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedTickets, setSelectedTickets] = useState<string[]>([]);
  const [filters, setFilters] = useState<any>({});

const fetchTickets = async () => {
  setLoading(true);
  try {
    const token = localStorage.getItem("token");
    if (!token) {
      throw new Error("No authentication token found");
    }

    // Fetch assigned tickets for the support agent
    const res = await fetch("/api/assigned", {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      credentials: "include",
    });

    if (res.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/";
      return;
    }

    if (!res.ok) {
      throw new Error("Failed to fetch tickets");
    }

    const data = await res.json();
    const allTickets = data.tickets || [];

    // Normalize ticket status to match frontend expectations
    const normalizedTickets = allTickets.map((ticket: any) => ({
      ...ticket,
      status: ticket.status === "open" || ticket.status === "Open" ? "open" :
              ticket.status === "in_progress" || ticket.status === "Pending" || ticket.status === "In Progress" ? "in-progress" :
              ticket.status === "closed" || ticket.status === "Closed" ? "closed" :
              ticket.status?.toLowerCase() || "open",
      assigned_to: ticket.assigned_to_name || ticket.assignedTo || ticket.assigned_to || "Unassigned",
      created_at: ticket.created_at || ticket.createdAt,
    }));

    // Filter by active tab and search
    const filtered = normalizedTickets.filter((t: any) => {
      const statusMatch = activeTab === "all" || t.status === activeTab;
      const searchMatch = !search || t.subject?.toLowerCase().includes(search.toLowerCase());
      return statusMatch && searchMatch;
    });

    // Paginate results
    const paginatedTickets = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
    const totalPagesCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));

    setTickets(paginatedTickets);
    setTotalPages(totalPagesCount);
  } catch (error: any) {
    console.error("Error fetching tickets:", error);
    toast.error(error.message || "Unable to load tickets");
    setTickets([]);
    setTotalPages(1);
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    fetchTickets();
  }, [activeTab, search, page]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setPage(1); // reset to first page on search
  };

  const handleBulkAction = async (action: string, ticketIds: string[]) => {
    const token = localStorage.getItem('token');
    if (!token) {
      toast.error('Authentication required');
      return;
    }

    try {
      // Implement bulk actions based on action type
      switch (action) {
        case 'assign':
          // Open assign modal or handle assignment
          toast.info('Assign action - to be implemented');
          break;
        case 'change-status':
          toast.info('Change status action - to be implemented');
          break;
        case 'change-priority':
          toast.info('Change priority action - to be implemented');
          break;
        case 'archive':
          toast.info('Archive action - to be implemented');
          break;
        case 'delete':
          toast.info('Delete action - to be implemented');
          break;
        default:
          toast.error('Unknown action');
      }
      setSelectedTickets([]);
      fetchTickets(); // Refresh tickets after bulk action
    } catch (error: any) {
      throw new Error(error.message || 'Failed to perform bulk action');
    }
  };

  const statusColors: Record<string, string> = {
    open: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
    "in-progress":
      "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300",
    closed: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <AdvancedFilters onFilterChange={setFilters} />
      </div>

      <Tabs value={activeTab} onValueChange={(val) => {
        setActiveTab(val);
        setPage(1);
      }}>
        <TabsList className="flex gap-2 mb-6">
          {["open", "in-progress", "closed"].map((status) => {
            const statusConfig: Record<string, { gradient: string; icon: string }> = {
              open: { gradient: "from-emerald-500 via-green-500 to-emerald-600", icon: "🟢" },
              "in-progress": { gradient: "from-amber-500 via-yellow-500 to-amber-600", icon: "🟡" },
              closed: { gradient: "from-slate-500 via-gray-500 to-slate-600", icon: "⚫" },
            };
            const config = statusConfig[status] || { gradient: "from-blue-500 to-blue-600", icon: "📋" };
            
            return (
              <TabsTrigger
                key={status}
                value={status}
                className={activeTab === status ? `bg-gradient-to-r ${config.gradient}` : ""}
              >
                <span className="mr-2">{config.icon}</span>
                {status
                  .replace("-", " ")
                  .replace(/\b\w/g, (c) => c.toUpperCase())}
              </TabsTrigger>
            );
          })}
        </TabsList>

        {["open", "in-progress", "closed"].map((status) => (
          <TabsContent key={status} value={status}>
            <div className="space-y-4 mt-4">
              <Input
                placeholder="Search tickets..."
                value={search}
                onChange={handleSearchChange}
                className="max-w-sm"
              />

              {loading ? (
                <div className="flex items-center justify-center p-8">
                  <Loader2 className="animate-spin h-6 w-6 text-muted-foreground" />
                </div>
              ) : tickets.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  No tickets found.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {Array.isArray(tickets) &&
                    tickets.map((ticket) => (
                    <Card 
                      key={ticket.id}
                      className={`cursor-pointer transition-all ${
                        selectedTickets.includes(String(ticket.id))
                          ? 'ring-2 ring-blue-500 bg-blue-50 dark:bg-blue-900/20'
                          : ''
                      }`}
                      onClick={() => {
                        const ticketId = String(ticket.id);
                        setSelectedTickets(prev =>
                          prev.includes(ticketId)
                            ? prev.filter(id => id !== ticketId)
                            : [...prev, ticketId]
                        );
                      }}
                    >
                      <CardHeader className="flex flex-row items-start justify-between">
                        <CardTitle className="text-base flex-1">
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
                          className="w-4 h-4 text-blue-600 rounded"
                        />
                      </CardHeader>
                      <CardContent className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Status:</span>
                          <Badge
                            className={statusColors[ticket.status] || ""}
                          >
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
                          <span>{ticket.created_at ? new Date(ticket.created_at).toLocaleDateString() : "N/A"}</span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              <div className="flex justify-between items-center pt-4">
                <span className="text-sm text-muted-foreground">
                  Page {page} of {totalPages}
                </span>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page === 1}
                    onClick={() => setPage((prev) => prev - 1)}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page === totalPages}
                    onClick={() => setPage((prev) => prev + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </div>
        </TabsContent>
      ))}
      </Tabs>

      <BulkActions
        selectedTickets={selectedTickets}
        onBulkAction={handleBulkAction}
        onClearSelection={() => setSelectedTickets([])}
      />
    </div>
  );
};

export default SupportDashboard;
