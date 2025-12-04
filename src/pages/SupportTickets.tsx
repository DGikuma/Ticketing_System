import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { TicketIcon, EyeIcon, PencilIcon } from 'lucide-react';
import TicketActionModal from '@/components/modals/TicketActionModal';
import { toast } from 'react-toastify';

type Ticket = {
  id: string;
  subject: string;      // ✅ matches backend
  status: string;
  createdAt: string;
  description: string;
  priority: string;
  assignedTo: string;
  attachments: any[];
  comments: any[];
};

const statusColors: Record<string, string> = {
  Open: 'bg-red-100 text-red-700 dark:bg-red-700 dark:text-white',
  'In Progress': 'bg-yellow-100 text-yellow-700 dark:bg-yellow-700 dark:text-white',
  Closed: 'bg-green-100 text-green-700 dark:bg-green-700 dark:text-white',
  open: 'bg-red-100 text-red-700 dark:bg-red-700 dark:text-white',
  'in-progress': 'bg-yellow-100 text-yellow-700 dark:bg-yellow-700 dark:text-white',
  'in_progress': 'bg-yellow-100 text-yellow-700 dark:bg-yellow-700 dark:text-white',
  closed: 'bg-green-100 text-green-700 dark:bg-green-700 dark:text-white',
};

const SupportTickets: React.FC = () => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // ✅ Fetch assigned tickets from API
  const fetchTickets = async () => {
    setLoading(true);
    try {
      const apiUrl = '/api/assigned'; 
      const token = localStorage.getItem('token');

      if (!token) {
        throw new Error('No authentication token found');
      }

      const res = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      if (res.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/';
        return;
      }

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || data.error || 'Failed to fetch tickets');
      }

      // Normalize ticket data structure
      const normalizedTickets = (data.tickets || []).map((ticket: any) => ({
        id: String(ticket.id),
        subject: ticket.subject || ticket.title || 'No Subject',
        status: ticket.status || 'open',
        createdAt: ticket.createdAt || ticket.created_at || new Date().toISOString(),
        description: ticket.description || '',
        priority: ticket.priority || 'medium',
        assignedTo: ticket.assignedTo || ticket.assigned_to_name || ticket.assigned_to || 'Unassigned',
        attachments: ticket.attachments || [],
        comments: ticket.comments || [],
      }));

      setTickets(normalizedTickets);
      setError('');

    } catch (err: any) {
      console.error("❌ Error in fetchTickets:", err);
      setError(err.message || 'Unable to load tickets');
      toast.error(`Failed to load tickets: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const filteredTickets = useMemo(() => {
    return tickets.filter(ticket =>
      ticket.subject.toLowerCase().includes(search.toLowerCase())
    );
  }, [tickets, search]);

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
          <TicketIcon className="w-6 h-6 text-blue-500" />
          My Assigned Tickets
        </h2>
        <Input
          placeholder="Search tickets..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm dark:bg-zinc-800"
        />
      </div>

      {loading && <p className="text-gray-500">Loading tickets...</p>}
      {error && <p className="text-red-500">{error}</p>}

      {/* ✅ Graceful fallback */}
      {!loading && !error && filteredTickets.length === 0 && (
        <p className="text-gray-500 dark:text-gray-400 italic text-center py-10">
          No tickets assigned.
        </p>
      )}

      <div className="grid gap-4">
        {filteredTickets.map((ticket) => (
          <motion.div
            key={ticket.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-zinc-800 p-4 rounded-xl shadow flex flex-col sm:flex-row justify-between items-start sm:items-center"
          >
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                {ticket.subject}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Created: {new Date(ticket.createdAt || ticket.created_at || Date.now()).toLocaleDateString()}
              </p>
              <Badge className={`mt-2 ${statusColors[ticket.status] || ''}`}>
                {ticket.status === 'open' ? 'Open' :
                 ticket.status === 'in_progress' || ticket.status === 'in-progress' ? 'In Progress' :
                 ticket.status === 'closed' ? 'Closed' :
                 ticket.status}
              </Badge>
            </div>
            <div className="flex gap-2 mt-4 sm:mt-0">
              <Button
                className="bg-blue-600 hover:bg-blue-700 text-white"
                onClick={() => {
                  setSelectedTicket(ticket);
                  setEditMode(false);
                }}
              >
                <PencilIcon className="w-4 h-4 mr-1" />
                Action Ticket
              </Button>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {selectedTicket && (
          <TicketActionModal
            ticket={selectedTicket}
            onClose={() => {
              setSelectedTicket(null);
              setEditMode(false);
            }}
            onUpdate={() => {
              fetchTickets(); // 🔄 refresh list after updating
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default SupportTickets;
