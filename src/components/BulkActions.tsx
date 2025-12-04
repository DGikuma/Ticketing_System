import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CheckSquare, 
  X, 
  Archive, 
  UserPlus, 
  Tag, 
  Trash2,
  MoreVertical,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'react-toastify';

interface BulkActionsProps {
  selectedTickets: string[];
  onBulkAction: (action: string, ticketIds: string[]) => Promise<void>;
  onClearSelection: () => void;
}

const BulkActions: React.FC<BulkActionsProps> = ({
  selectedTickets,
  onBulkAction,
  onClearSelection,
}) => {
  const [loading, setLoading] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  if (selectedTickets.length === 0) return null;

  const actions = [
    { id: 'assign', label: 'Assign Agent', icon: UserPlus, color: 'text-blue-600' },
    { id: 'change-status', label: 'Change Status', icon: Tag, color: 'text-green-600' },
    { id: 'change-priority', label: 'Change Priority', icon: Tag, color: 'text-yellow-600' },
    { id: 'archive', label: 'Archive', icon: Archive, color: 'text-gray-600' },
    { id: 'delete', label: 'Delete', icon: Trash2, color: 'text-red-600' },
  ];

  const handleAction = async (actionId: string) => {
    setLoading(true);
    try {
      await onBulkAction(actionId, selectedTickets);
      setShowMenu(false);
      toast.success(`Bulk action completed for ${selectedTickets.length} ticket(s)`);
    } catch (error: any) {
      toast.error(error.message || 'Failed to perform bulk action');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50"
      >
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 p-4 flex items-center gap-4">
          <div className="flex items-center gap-2">
            <CheckSquare className="w-5 h-5 text-blue-600" />
            <span className="font-semibold text-gray-900 dark:text-white">
              {selectedTickets.length} selected
            </span>
          </div>

          <div className="flex items-center gap-2 border-l border-gray-200 dark:border-gray-700 pl-4">
            {actions.slice(0, 3).map((action) => {
              const Icon = action.icon;
              return (
                <Button
                  key={action.id}
                  variant="outline"
                  size="sm"
                  onClick={() => handleAction(action.id)}
                  disabled={loading}
                  className="flex items-center gap-2"
                >
                  <Icon className={`w-4 h-4 ${action.color}`} />
                  <span className="hidden sm:inline">{action.label}</span>
                </Button>
              );
            })}

            {/* More Actions Dropdown */}
            <div className="relative">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowMenu(!showMenu)}
                disabled={loading}
              >
                <MoreVertical className="w-4 h-4" />
              </Button>

              <AnimatePresence>
                {showMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute bottom-full right-0 mb-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-2 min-w-[180px]"
                  >
                    {actions.slice(3).map((action) => {
                      const Icon = action.icon;
                      return (
                        <button
                          key={action.id}
                          onClick={() => handleAction(action.id)}
                          disabled={loading}
                          className="w-full flex items-center gap-2 px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 text-left"
                        >
                          <Icon className={`w-4 h-4 ${action.color}`} />
                          <span>{action.label}</span>
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={onClearSelection}
              disabled={loading}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>

          {loading && (
            <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default BulkActions;

