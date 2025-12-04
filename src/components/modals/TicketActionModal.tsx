import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Save, 
  MessageSquare, 
  Paperclip, 
  Clock, 
  User, 
  CheckCircle,
  FileText,
  Send,
  Loader2,
  Tag
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'react-toastify';
import { format } from 'date-fns';
import clsx from 'clsx';
import { jwtDecode } from 'jwt-decode';

interface Comment {
  id: number;
  comment: string;
  createdAt: string;
  created_at?: string;
  userId?: number;
  userName?: string;
  user_name?: string;
}

interface Attachment {
  id?: number;
  fileName?: string;
  fileUrl?: string;
  name?: string;
  url?: string;
  type?: string;
}

interface TicketData {
  id: string;
  subject?: string;
  title?: string;
  description: string;
  status: string;
  priority: string;
  createdAt?: string;
  created_at?: string;
  assigned_to_name?: string;
  assignedTo?: string;
  assigned_to?: string;
  user_id?: number;
  created_by?: number;
  comments?: Comment[];
  attachments?: Attachment[];
}

interface Props {
  ticket: TicketData;
  onClose: () => void;
  onUpdate?: () => void;
}

const TicketActionModal: React.FC<Props> = ({ ticket, onClose, onUpdate }) => {
  const [loading, setLoading] = useState(false);
  const [fetchingTicket, setFetchingTicket] = useState(true);
  const [ticketData, setTicketData] = useState<TicketData>(ticket);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [commentLoading, setCommentLoading] = useState(false);
  
  // Get current user info
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
  const currentUserId = currentUser?.id;
  const token = localStorage.getItem('token');
  let decodedUser: any = null;
  try {
    if (token) {
      decodedUser = jwtDecode(token);
    }
  } catch (e) {
    // Ignore decode errors
  }
  
  // Check if ticket is closed
  const isClosed = ticketData.status?.toLowerCase() === 'closed' || 
                   ticket.status?.toLowerCase() === 'closed';
  
  // Disable actions if ticket is closed
  const canEdit = !isClosed;
  const canComment = !isClosed;
  
  // Form states
  const [subject, setSubject] = useState(ticket.subject || ticket.title || '');
  const [description, setDescription] = useState(ticket.description);
  const [status, setStatus] = useState(() => {
    const s = ticket.status?.toLowerCase();
    if (s === 'open') return 'open';
    if (s === 'in_progress' || s === 'in-progress' || s === 'pending') return 'in_progress';
    if (s === 'closed') return 'closed';
    return 'open';
  });
  const [priority, setPriority] = useState(ticket.priority?.toLowerCase() || 'medium');
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [showResolutionNotes, setShowResolutionNotes] = useState(false);
  
  const commentsEndRef = useRef<HTMLDivElement>(null);

  // Fetch full ticket details with comments
  useEffect(() => {
    const fetchTicketDetails = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          setFetchingTicket(false);
          return;
        }

        const ticketId = String(ticket.id);
        const res = await fetch(`/api/assigned/${ticketId}`, {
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

        if (res.ok) {
          const data = await res.json();
          setTicketData(data);
          setComments(data.comments || []);
          setSubject(data.subject || data.title || '');
          setDescription(data.description || '');
          
          const s = data.status?.toLowerCase();
          if (s === 'open') setStatus('open');
          else if (s === 'in_progress' || s === 'in-progress' || s === 'pending') setStatus('in_progress');
          else if (s === 'closed') setStatus('closed');
          
          setPriority(data.priority?.toLowerCase() || 'medium');
        } else {
          // If API fails, use the ticket data we already have
          setTicketData(ticket);
          setComments(ticket.comments || []);
        }
      } catch (error) {
        console.error('Error fetching ticket details:', error);
        // Fallback to provided ticket data
        setTicketData(ticket);
        setComments(ticket.comments || []);
      } finally {
        setFetchingTicket(false);
      }
    };

    fetchTicketDetails();
  }, [ticket.id]);

  // Scroll to bottom when new comments are added
  useEffect(() => {
    commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [comments]);

  // Show resolution notes field when closing ticket
  useEffect(() => {
    if (status === 'closed' && !showResolutionNotes) {
      setShowResolutionNotes(true);
    }
  }, [status]);

  const handleAddComment = async () => {
    if (!newComment.trim()) {
      toast.error('Please enter a comment');
      return;
    }

    // Prevent commenting on closed tickets
    if (isClosed) {
      toast.error('Cannot add comments to closed tickets');
      return;
    }

    setCommentLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Authentication required');
        return;
      }

      const ticketId = String(ticket.id);
      const res = await fetch(`/api/assigned/${ticketId}/comments`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ comment: newComment.trim() }),
      });

      if (res.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/';
        return;
      }

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to add comment');
      }

      const newCommentData = await res.json();
      
      // Refresh comments from server to get the latest data
      const commentsRes = await fetch(`/api/assigned/${ticketId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        credentials: 'include',
      });
      
      if (commentsRes.ok) {
        const ticketData = await commentsRes.json();
        setComments(ticketData.comments || []);
      } else {
        // Fallback: add comment locally if refresh fails
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        setComments(prev => [...prev, {
          id: newCommentData.id || Date.now(),
          comment: newComment.trim(),
          createdAt: newCommentData.createdAt || newCommentData.created_at || new Date().toISOString(),
          userId: user.id,
          userName: user.name || 'You',
        }]);
      }
      
      setNewComment('');
      toast.success('Comment added successfully');
    } catch (error: any) {
      console.error('Error adding comment:', error);
      toast.error(error.message || 'Failed to add comment');
    } finally {
      setCommentLoading(false);
    }
  };

  const handleSave = async () => {
    // Prevent editing closed tickets
    if (isClosed) {
      toast.error('Cannot edit closed tickets');
      return;
    }

    // Validate resolution notes if closing ticket
    if (status === 'closed' && !resolutionNotes.trim()) {
      toast.error('Please provide resolution notes before closing the ticket');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Authentication required');
        return;
      }

      const updateData: any = {
        subject: subject.trim(),
        description: description.trim(),
        status: status === 'in_progress' ? 'in_progress' : status,
        priority: priority.toLowerCase(),
      };

      // Add resolution notes to description if closing
      if (status === 'closed' && resolutionNotes.trim()) {
        updateData.description = `${description.trim()}\n\n--- Resolution Notes ---\n${resolutionNotes.trim()}`;
      }

      const ticketId = String(ticket.id);
      const res = await fetch(`/api/assigned/${ticketId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(updateData),
      });

      if (res.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/';
        return;
      }

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to update ticket');
      }

      toast.success(status === 'closed' ? 'Ticket closed successfully' : 'Ticket updated successfully');
      if (onUpdate) onUpdate();
      onClose();
    } catch (error: any) {
      console.error('Error updating ticket:', error);
      toast.error(error.message || 'Failed to update ticket');
    } finally {
      setLoading(false);
    }
  };

  const statusOptions = [
    { value: 'open', label: 'Open', color: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' },
    { value: 'in_progress', label: 'In Progress', color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300' },
    { value: 'closed', label: 'Closed', color: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300' },
  ];

  const priorityOptions = [
    { value: 'low', label: 'Low', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300' },
    { value: 'medium', label: 'Medium', color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300' },
    { value: 'high', label: 'High', color: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300' },
  ];

  const currentStatus = statusOptions.find(s => s.value === status);
  const currentPriority = priorityOptions.find(p => p.value === priority);

  if (fetchingTicket) {
    return (
      <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-8 shadow-xl">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto" />
          <p className="mt-4 text-gray-600 dark:text-gray-300">Loading ticket details...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col"
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Ticket #{ticket.id}
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {ticketData.createdAt || ticketData.created_at 
                  ? format(new Date(ticketData.createdAt || ticketData.created_at), 'PPpp')
                  : 'No date'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Ticket Details */}
              <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-6 space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <Tag className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Ticket Details</h3>
                </div>

                {/* Assigned To Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    <User className="w-4 h-4 inline mr-1" />
                    Assigned To
                  </label>
                  <Input
                    value={ticketData.assigned_to_name || ticketData.assignedTo || ticketData.assigned_to || 'Unassigned'}
                    readOnly
                    className="w-full bg-gray-100 dark:bg-gray-700 cursor-not-allowed"
                    placeholder="Assigned agent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Subject
                  </label>
                  <Input
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full"
                    placeholder="Ticket subject"
                    disabled={!canEdit}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Description
                  </label>
                  <Textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={6}
                    className="w-full resize-none"
                    placeholder="Ticket description"
                    disabled={!canEdit}
                  />
                </div>

                {/* Status and Priority */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Status
                    </label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                      className="w-full p-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      disabled={!canEdit}
                    >
                      {statusOptions.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Priority
                    </label>
                    <select
                      value={priority}
                      onChange={(e) => setPriority(e.target.value)}
                      className="w-full p-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      disabled={!canEdit}
                    >
                      {priorityOptions.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Resolution Notes */}
                {showResolutionNotes && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <CheckCircle className="w-4 h-4 inline mr-1" />
                      Resolution Notes <span className="text-red-500">*</span>
                    </label>
                    <Textarea
                      value={resolutionNotes}
                      onChange={(e) => setResolutionNotes(e.target.value)}
                      rows={4}
                      className="w-full resize-none"
                      placeholder="Describe how this ticket was resolved..."
                      required
                    />
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      Required when closing a ticket
                    </p>
                  </motion.div>
                )}
              </div>

              {/* Comments Section */}
              <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <MessageSquare className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Comments ({comments.length})
                  </h3>
                </div>

                {/* Comments List */}
                <div className="space-y-4 mb-4 max-h-96 overflow-y-auto pr-2">
                  {comments.length === 0 ? (
                    <p className="text-sm text-gray-500 dark:text-gray-400 italic text-center py-8">
                      No comments yet. Start the conversation...
                    </p>
                  ) : (
                    comments.map((comment) => (
                      <div
                        key={comment.id}
                        className="bg-white dark:bg-gray-700 rounded-lg p-4 shadow-sm"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-semibold">
                            {(comment.userName || comment.user_name || 'U')[0].toUpperCase()}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-medium text-gray-900 dark:text-white">
                                {comment.userName || comment.user_name || 'Unknown User'}
                              </span>
                              <span className="text-xs text-gray-500 dark:text-gray-400">
                                {format(
                                  new Date(comment.createdAt || comment.created_at || Date.now()),
                                  'PPpp'
                                )}
                              </span>
                            </div>
                            <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                              {comment.comment}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                  <div ref={commentsEndRef} />
                </div>

                {/* Add Comment */}
                {isClosed ? (
                  <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                    <p className="text-sm text-yellow-800 dark:text-yellow-300 flex items-center gap-2">
                      <CheckCircle className="w-4 h-4" />
                      This ticket is closed. Comments and edits are disabled.
                    </p>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Textarea
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                          handleAddComment();
                        }
                      }}
                      placeholder="Add a comment... (Ctrl/Cmd + Enter to send)"
                      rows={3}
                      className="flex-1 resize-none"
                      disabled={!canComment}
                    />
                    <Button
                      onClick={handleAddComment}
                      disabled={commentLoading || !newComment.trim() || !canComment}
                      className="self-end"
                    >
                      {commentLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                )}
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-4">
              {/* Status Badge */}
              <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Current Status</h4>
                <Badge className={clsx('w-full justify-center py-2', currentStatus?.color)}>
                  {currentStatus?.label}
                </Badge>
              </div>

              {/* Priority Badge */}
              <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Priority</h4>
                <Badge className={clsx('w-full justify-center py-2', currentPriority?.color)}>
                  {currentPriority?.label}
                </Badge>
              </div>

              {/* Ticket Info */}
              <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 space-y-3">
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Ticket Information</h4>
                
                <div className="flex items-center gap-2 text-sm">
                  <User className="w-4 h-4 text-gray-500" />
                  <span className="text-gray-600 dark:text-gray-400">Assigned To:</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {ticketData.assigned_to_name || ticketData.assignedTo || 'Unassigned'}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-sm">
                  <Clock className="w-4 h-4 text-gray-500" />
                  <span className="text-gray-600 dark:text-gray-400">Created:</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {ticketData.createdAt || ticketData.created_at
                      ? format(new Date(ticketData.createdAt || ticketData.created_at), 'PP')
                      : 'N/A'}
                  </span>
                </div>

                {ticketData.attachments && ticketData.attachments.length > 0 && (
                  <div className="flex items-center gap-2 text-sm">
                    <Paperclip className="w-4 h-4 text-gray-500" />
                    <span className="text-gray-600 dark:text-gray-400">Attachments:</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {ticketData.attachments.length}
                    </span>
                  </div>
                )}
              </div>

              {/* Quick Actions */}
              {!isClosed && (
                <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Quick Actions</h4>
                  <div className="space-y-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full justify-start"
                      onClick={() => setStatus('in_progress')}
                      disabled={status === 'in_progress' || !canEdit}
                    >
                      <Clock className="w-4 h-4 mr-2" />
                      Mark In Progress
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full justify-start"
                      onClick={() => {
                        setStatus('closed');
                        setShowResolutionNotes(true);
                      }}
                      disabled={status === 'closed' || !canEdit}
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Close Ticket
                    </Button>
                  </div>
                </div>
              )}

              {/* Closed Ticket Notice */}
              {isClosed && (
                <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                    <h4 className="text-sm font-medium text-yellow-800 dark:text-yellow-300">Ticket Closed</h4>
                  </div>
                  <p className="text-xs text-yellow-700 dark:text-yellow-400">
                    This ticket has been closed. No further actions or comments are allowed.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={loading || !subject.trim() || !description.trim() || !canEdit}
            className="bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Saving...
              </>
            ) : isClosed ? (
              <>
                <CheckCircle className="w-4 h-4 mr-2" />
                Ticket Closed
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Save Changes
              </>
            )}
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default TicketActionModal;

