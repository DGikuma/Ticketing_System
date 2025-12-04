import { useEffect, useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BellRing, CheckCircle2, Info } from "lucide-react";
import { motion } from "framer-motion";

interface Notification {
  id: number;
  message: string;
  read: boolean;
  created_at: string;
  user_id?: number;
  user_name?: string;
  user_email?: string;
  user_role?: string;
  ticket_subject?: string;
}

const dummyNotifications: Notification[] = [
  {
    id: 1,
    message: "🧠 AI analysis ready for ticket #302",
    read: false,
    created_at: new Date().toISOString(),
  },
  {
    id: 2,
    message: "🎫 New ticket assigned to you: #289",
    read: false,
    created_at: new Date().toISOString(),
  },
  {
    id: 3,
    message: "✅ Ticket #251 marked as resolved",
    read: true,
    created_at: new Date(Date.now() - 3600 * 1000).toISOString(),
  },
  {
    id: 4,
    message: "📌 Reminder: SLA breach on ticket #277",
    read: true,
    created_at: new Date(Date.now() - 86400000).toISOString(),
  },
];

export default function Notifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"unread" | "read">("unread");

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;

        const res = await fetch('/api/notifications', {
          headers: { Authorization: `Bearer ${token}` },
          credentials: 'include',
        });

        if (res.ok) {
          const data = await res.json();
          setNotifications(data);
        }
      } catch (err) {
        console.error('Error fetching notifications:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, []);

  const unread = notifications.filter((n) => !n.read);
  const read = notifications.filter((n) => n.read);

  const markAsRead = async (notificationId: number) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      await fetch(`/api/notifications/${notificationId}/read`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
        credentials: 'include',
      });

      // Update local state
      setNotifications(prev =>
        prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
      );
    } catch (err) {
      console.error('Error marking notification as read:', err);
    }
  };

  const markAllAsRead = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      await fetch('/api/notifications/mark-read', {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
        credentials: 'include',
      });

      // Update local state
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (err) {
      console.error('Error marking all as read:', err);
    }
  };

  const renderCard = (n: Notification) => (
    <motion.div
      key={n.id}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card
        className={`relative overflow-hidden border-l-4 ${
          n.read ? "border-green-500" : "border-blue-500"
        } hover:shadow-xl transition-all duration-300 cursor-pointer`}
        onClick={() => !n.read && markAsRead(n.id)}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-100/10 to-transparent dark:via-blue-400/5 pointer-events-none" />
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              {n.read ? (
                <CheckCircle2 className="text-green-500 w-5 h-5" />
              ) : (
                <BellRing className="text-blue-500 w-5 h-5 animate-pulse" />
              )}
              <CardTitle className="text-base font-semibold">{n.message}</CardTitle>
            </div>
            {(n.user_name || n.user_email) && (
              <div className="text-xs text-gray-500 mt-1 ml-7">
                To: {n.user_name || n.user_email} {n.user_role && `(${n.user_role})`}
              </div>
            )}
            {n.ticket_subject && (
              <div className="text-xs text-gray-500 mt-1 ml-7">
                Ticket: {n.ticket_subject}
              </div>
            )}
          </div>
          {!n.read && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                markAsRead(n.id);
              }}
              className="text-xs text-blue-600 hover:underline whitespace-nowrap"
            >
              Mark read
            </button>
          )}
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pl-8">
          {new Date(n.created_at).toLocaleString()}
        </CardContent>
      </Card>
    </motion.div>
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Notifications</h1>
        {unread.length > 0 && (
          <button
            onClick={markAllAsRead}
            className="text-sm text-blue-600 hover:underline"
          >
            Mark all as read
          </button>
        )}
      </div>
      <Tabs defaultValue={activeTab} value={activeTab} onValueChange={(v: any) => setActiveTab(v)} className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger
            value="unread"
            className={activeTab === "unread" ? "bg-gradient-to-r from-blue-500 via-indigo-500 to-blue-600 shadow-lg" : ""}
          >
            <span className="mr-2">🔔</span>
            Unread 
            <Badge className="ml-2 bg-white/20 text-white border-white/30">{unread.length}</Badge>
          </TabsTrigger>
          <TabsTrigger
            value="read"
            className={activeTab === "read" ? "bg-gradient-to-r from-emerald-500 via-green-500 to-emerald-600 shadow-lg" : ""}
          >
            <span className="mr-2">✅</span>
            Read 
            <Badge className="ml-2 bg-white/20 text-white border-white/30">{read.length}</Badge>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="unread">
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading notifications...</p>
          ) : unread.length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Card className="text-center">
                <CardHeader>
                  <CardTitle>
                    <Info className="inline-block w-5 h-5 mr-2 text-blue-500" />
                    No Unread Notifications
                  </CardTitle>
                </CardHeader>
              </Card>
            </motion.div>
          ) : (
            <div className="grid gap-4 mt-4">{unread.map(renderCard)}</div>
          )}
        </TabsContent>

        <TabsContent value="read">
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading notifications...</p>
          ) : read.length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Card className="text-center">
                <CardHeader>
                  <CardTitle>
                    <Info className="inline-block w-5 h-5 mr-2 text-green-500" />
                    No Read Notifications
                  </CardTitle>
                </CardHeader>
              </Card>
            </motion.div>
          ) : (
            <div className="grid gap-4 mt-4">{read.map(renderCard)}</div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
