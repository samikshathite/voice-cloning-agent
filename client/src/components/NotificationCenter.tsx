import { useState, useEffect } from 'react';
import { Bell, X, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { trpc } from '@/lib/trpc';

interface Notification {
  id: number;
  type: 'job_completed' | 'job_failed' | 'system';
  title: string;
  message: string;
  read: boolean;
  createdAt: Date;
  relatedJobId?: number;
}

export function NotificationCenter() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Fetch notifications
  const { data: notificationsData, refetch } = trpc.notifications.list.useQuery(
    undefined,
    {
      refetchInterval: 5000, // Poll every 5 seconds
    }
  );

  useEffect(() => {
    if (notificationsData) {
      setNotifications(notificationsData);
    }
  }, [notificationsData]);

  const markAsReadMutation = trpc.notifications.markAsRead.useMutation();

  const markAsRead = async (notificationId: number) => {
    await markAsReadMutation.mutateAsync({ id: notificationId });
    refetch();
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  const getIcon = (type: string) => {
    switch (type) {
      case 'job_completed':
        return <CheckCircle className="w-5 h-5 text-green-400" />;
      case 'job_failed':
        return <AlertCircle className="w-5 h-5 text-red-400" />;
      default:
        return <Info className="w-5 h-5 text-cyan-400" />;
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'job_completed':
        return 'border-l-4 border-green-400 bg-green-500/10';
      case 'job_failed':
        return 'border-l-4 border-red-400 bg-red-500/10';
      default:
        return 'border-l-4 border-cyan-400 bg-cyan-500/10';
    }
  };

  return (
    <div className="relative">
      {/* Notification Bell Button */}
      <Button
        onClick={() => setIsOpen(!isOpen)}
        variant="ghost"
        size="sm"
        className="relative"
      >
        <Bell className="w-5 h-5 neon-cyan" />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
        )}
      </Button>

      {/* Notification Dropdown */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-96 bg-card border border-border rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto">
          <div className="sticky top-0 bg-card border-b border-border p-4 flex items-center justify-between">
            <h3 className="font-semibold text-foreground">Notifications</h3>
            <Button
              onClick={() => setIsOpen(false)}
              variant="ghost"
              size="sm"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>

          {notifications.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              <Bell className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>No notifications yet</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 ${getNotificationColor(notification.type)} ${
                    !notification.read ? 'bg-opacity-20' : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {getIcon(notification.type)}
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-foreground text-sm">
                        {notification.title}
                      </h4>
                      <p className="text-xs text-muted-foreground mt-1">
                        {notification.message}
                      </p>
                      <p className="text-xs text-muted-foreground mt-2">
                        {new Date(notification.createdAt).toLocaleString()}
                      </p>
                    </div>
                      <Button
                        onClick={() => {
                          setNotifications(notifications.filter(n => n.id !== notification.id));
                        }}
                        variant="ghost"
                        size="sm"
                        className="flex-shrink-0"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                  </div>
                  {!notification.read && (
                    <Button
                      onClick={() => markAsRead(notification.id)}
                      size="sm"
                      variant="outline"
                      className="mt-2 w-full text-xs"
                    >
                      Mark as read
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
