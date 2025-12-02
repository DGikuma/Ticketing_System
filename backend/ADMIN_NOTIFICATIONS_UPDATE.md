# Admin Notifications Feature Update

## Overview
Admins can now view all notifications (read and unread) that have been sent to agents and support staff.

## Changes Made

### Backend (`backend/src/routes/notificationsRoutes.ts`)

1. **GET `/api/notifications`**
   - **Admins**: Returns all notifications for agents and support staff (up to 500)
   - **Agents/Users**: Returns only their own notifications (up to 100)
   - Includes user information (name, email, role) and ticket subject

2. **GET `/api/notifications/unread-count`**
   - **Admins**: Counts all unread notifications for agents and support staff
   - **Agents/Users**: Counts only their own unread notifications

3. **PATCH `/api/notifications/mark-read`**
   - Always marks only the requesting user's own notifications as read
   - Admins cannot mark agent notifications as read (agents must do it themselves)

### Frontend Updates

1. **AdminNotifications Page** (`src/pages/AdminNotifications.tsx`)
   - Shows agent name/email for each notification
   - Shows ticket subject when available
   - Displays user role (agent/support)

2. **AdminLayout Notification Dropdown** (`src/layouts/AdminLayout.tsx`)
   - Shows "To: [Agent Name]" for each notification
   - Displays all agent notifications in the dropdown

## Features

✅ Admins see all agent/support notifications
✅ Shows which agent received each notification
✅ Shows ticket subject for context
✅ Unread count includes all agent notifications
✅ Admins can only mark their own notifications as read
✅ Agents still see only their own notifications

## Query Details

### Admin View Query
```sql
SELECT 
  n.id,
  n.user_id,
  n.ticket_id,
  n.type,
  n.message,
  n.read,
  n.created_at,
  n.read_at,
  t.subject as ticket_subject,
  u.name as user_name,
  u.email as user_email,
  u.role as user_role
FROM notifications n
LEFT JOIN tickets t ON n.ticket_id = t.id
LEFT JOIN users u ON n.user_id = u.id
WHERE u.role IN ('agent', 'support') OR n.user_id = $1
ORDER BY n.created_at DESC
LIMIT 500
```

### Agent/User View Query
```sql
SELECT 
  n.id,
  n.user_id,
  n.ticket_id,
  n.type,
  n.message,
  n.read,
  n.created_at,
  n.read_at,
  t.subject as ticket_subject,
  u.name as user_name,
  u.email as user_email,
  u.role as user_role
FROM notifications n
LEFT JOIN tickets t ON n.ticket_id = t.id
LEFT JOIN users u ON n.user_id = u.id
WHERE n.user_id = $1
ORDER BY n.created_at DESC
LIMIT 100
```

## Usage

1. **Admin Login**: Admins will see all notifications sent to agents
2. **Agent Login**: Agents see only their own notifications
3. **Notification Badge**: Shows total unread count for admins (all agent notifications)
4. **Mark as Read**: Admins can only mark their own notifications as read

## Testing

1. Create notifications for agents (assign tickets, add comments, etc.)
2. Login as admin
3. Check notification dropdown - should show all agent notifications
4. Check AdminNotifications page - should list all agent notifications with agent names
5. Login as agent - should see only their own notifications

