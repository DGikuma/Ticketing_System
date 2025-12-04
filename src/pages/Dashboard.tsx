import React, { useEffect, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";

import { Ticket } from "../types/tickets";
import CreateTicketModal from "@/components/modals/CreateTicketModal";
import AdvancedFilters from "@/components/AdvancedFilters";

import { Loader2, Plus, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { jwtDecode } from "jwt-decode";

const PAGE_SIZE = 5;

const UserDashboard = () => {
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("open");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [user, setUser] = useState<any>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [filters, setFilters] = useState<any>({});

  const [ticketsByStatus, setTicketsByStatus] = useState<Record<string, Ticket[]>>({
    open: [],
    "in_progress": [],
    closed: [],
  });

  const [totalPagesByStatus, setTotalPagesByStatus] = useState<Record<string, number>>({
    open: 1,
    "in_progress": 1,
    closed: 1,
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    console.log("[UserDashboard] Token from localStorage:", token);

    if (token) {
      try {
        const decoded = jwtDecode(token);
        console.log("[UserDashboard] Decoded token payload:", decoded);
        setUser(decoded);
      } catch (decodeError) {
        console.error("[UserDashboard] Token decoding failed:", decodeError);
      }
    } else {
      console.warn("[UserDashboard] No token found in localStorage.");
    }
  }, []);

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 500);
    return () => clearTimeout(delayDebounce);
  }, [searchInput]);

  const fetchTickets = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      console.warn("[fetchTickets] No token found, skipping fetch.");
      return;
    }

    try {
      setLoading(true);

      // Fetch tickets for the logged-in user
      const url = `/api/tickets?page=${page}&limit=${PAGE_SIZE}${search ? `&search=${encodeURIComponent(search)}` : ""}`;
      
      const res = await fetch(url, {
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
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to fetch tickets");
      }

      const data = await res.json();
      const allTickets = data.tickets || [];

      // Normalize ticket status and filter by user_id
      const normalizedTickets = allTickets
        .filter((ticket: any) => {
          // Only show tickets created by the logged-in user
          return ticket.user_id === user?.id || ticket.created_by === user?.id;
        })
        .map((ticket: any) => ({
          ...ticket,
          status: ticket.status === "Open" ? "open" :
                  ticket.status === "Pending" ? "in_progress" :
                  ticket.status === "Closed" ? "closed" :
                  ticket.status?.toLowerCase() || "open",
          assigned_to: ticket.assigned_to_name || ticket.assigned_to || "Unassigned",
        }));

      // Group tickets by status
      const groupedByStatus: Record<string, Ticket[]> = {
        open: [],
        in_progress: [],
        closed: [],
      };

      normalizedTickets.forEach((ticket: Ticket) => {
        const status = ticket.status === "in-progress" ? "in_progress" : ticket.status;
        if (groupedByStatus[status]) {
          groupedByStatus[status].push(ticket);
        }
      });

      // Paginate each status group
      Object.keys(groupedByStatus).forEach((status) => {
        const statusTickets = groupedByStatus[status];
        const startIndex = (page - 1) * PAGE_SIZE;
        const endIndex = startIndex + PAGE_SIZE;
        const paginatedTickets = statusTickets.slice(startIndex, endIndex);
        const totalPagesCount = Math.max(1, Math.ceil(statusTickets.length / PAGE_SIZE));

        setTicketsByStatus((prev) => ({
          ...prev,
          [status]: paginatedTickets,
        }));

        setTotalPagesByStatus((prev) => ({
          ...prev,
          [status]: totalPagesCount,
        }));
      });
    } catch (error: any) {
      console.error("[fetchTickets] Exception during fetch:", error);
      toast.error(error.message || "Failed to fetch tickets");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.id) {
      fetchTickets();
    }
  }, [activeTab, search, page, user?.id]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchInput(e.target.value);
  };

  const statusColors: Record<string, string> = {
    open: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
    "in_progress": "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300",
    closed: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
  };


  return (
    <div className="flex min-h-screen bg-muted text-foreground">
      <div className="flex-1 p-4 md:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold">My Tickets</h1>
            {user?.email && (
              <p className="text-muted-foreground text-sm mt-1">
                Logged in as: <strong>{user.email}</strong>
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <AdvancedFilters onFilterChange={setFilters} />
            <Button
              onClick={() => setShowCreateModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Ticket
            </Button>
          </div>
        </div>

        <Tabs
          value={activeTab}
          onValueChange={(val) => {
            setActiveTab(val);
            setPage(1);
          }}
        >
          <TabsList className="flex gap-2 mb-6">
            {["open", "in_progress", "closed"].map((status) => {
              const statusConfig: Record<string, { gradient: string; icon: string }> = {
                open: { gradient: "from-emerald-500 via-green-500 to-emerald-600", icon: "🟢" },
                in_progress: { gradient: "from-amber-500 via-yellow-500 to-amber-600", icon: "🟡" },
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
                  {status.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase())}
                </TabsTrigger>
              );
            })}
          </TabsList>

          {["open", "in_progress", "closed"].map((status) => (
            <TabsContent key={status} value={status}>
              <div className="space-y-4 mt-4">
                <Input
                  placeholder="Search tickets..."
                  value={searchInput}
                  onChange={handleSearchChange}
                  className="max-w-sm"
                />

                {loading && activeTab === status ? (
                  <div className="flex items-center justify-center p-8">
                    <Loader2 className="animate-spin h-6 w-6 text-muted-foreground" />
                  </div>
                ) : (
                  <>
                  {ticketsByStatus[status]?.length === 0 ? (
                    <p className="text-muted-foreground text-sm">No tickets found.</p>
                  ) : (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {ticketsByStatus[status].map((ticket) => (
                          <Card key={ticket.id}>
                            <CardHeader>
                              <CardTitle className="text-base">{ticket.subject}</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2 text-sm">
                              <div className="flex justify-between">
                                <span>Status:</span>
                                <Badge className={statusColors[ticket.status] || ""}>
                                  {ticket.status?.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase()) || "N/A"}
                                </Badge>
                              </div>
                              <div className="flex justify-between">
                                <span>Priority:</span>
                                <Badge variant="outline">{ticket.priority || "N/A"}</Badge>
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

                      {/* Pagination */}
                      <div className="flex justify-between items-center pt-4">
                        <span className="text-sm text-muted-foreground">
                          Page {page} of {totalPagesByStatus[status] || 1}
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
                            disabled={page >= (totalPagesByStatus[status] || 1)}
                            onClick={() => setPage((prev) => prev + 1)}
                          >
                            Next
                          </Button>
                        </div>
                      </div>
                    </>
                  )}
                  </>
                )}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </div>
  );
};

export default UserDashboard;
