# AlertConfirm Component Usage Guide

## Overview
The `AlertConfirm` component is a reusable, action-dependent alert box that replaces all message boxes and confirm dialogs across the system. The background color automatically changes based on the action type.

## Available Types

### 1. `delete` - Red/Orange Gradient
- **Use for**: Deleting users, agents, tickets, comments, etc.
- **Color**: Red to orange gradient
- **Icon**: Trash2
- **Default button**: "Delete"

### 2. `warning` - Yellow/Orange Gradient
- **Use for**: Warning messages, potentially dangerous actions
- **Color**: Yellow to orange gradient
- **Icon**: AlertTriangle
- **Default button**: "Continue"

### 3. `danger` - Dark Red Gradient
- **Use for**: Critical/dangerous actions
- **Color**: Dark red gradient
- **Icon**: Ban
- **Default button**: "Proceed"

### 4. `info` - Blue/Cyan Gradient
- **Use for**: Informational messages
- **Color**: Blue to cyan gradient
- **Icon**: Info
- **Default button**: "OK"

### 5. `success` - Green/Emerald Gradient
- **Use for**: Success confirmations
- **Color**: Green to emerald gradient
- **Icon**: CheckCircle2
- **Default button**: "OK"

### 6. `confirm` - Indigo/Purple Gradient
- **Use for**: General confirmations
- **Color**: Indigo to purple gradient
- **Icon**: ShieldAlert
- **Default button**: "Confirm"

## Basic Usage

```tsx
import AlertConfirm from '@/components/AlertConfirm';

const [showAlert, setShowAlert] = useState(false);
const [isLoading, setIsLoading] = useState(false);

<AlertConfirm
  isOpen={showAlert}
  onClose={() => setShowAlert(false)}
  onConfirm={async () => {
    setIsLoading(true);
    // Your action here
    await deleteSomething();
    setIsLoading(false);
    setShowAlert(false);
  }}
  type="delete"
  title="Delete Item"
  message="Are you sure you want to delete this item?"
  confirmText="Delete"
  isLoading={isLoading}
/>
```

## Examples

### Delete User
```tsx
<AlertConfirm
  isOpen={showDeleteDialog}
  onClose={() => setShowDeleteDialog(false)}
  onConfirm={async () => {
    await deleteUser(userId);
    setShowDeleteDialog(false);
  }}
  type="delete"
  title="Delete User Account"
  message={`Are you sure you want to delete "${userName}"?`}
  confirmText="Delete User"
  isLoading={deleting}
/>
```

### Warning Action
```tsx
<AlertConfirm
  isOpen={showWarning}
  onClose={() => setShowWarning(false)}
  onConfirm={async () => {
    await performAction();
    setShowWarning(false);
  }}
  type="warning"
  title="Warning"
  message="This action may have unintended consequences."
  confirmText="Continue Anyway"
/>
```

### Success Confirmation
```tsx
<AlertConfirm
  isOpen={showSuccess}
  onClose={() => setShowSuccess(false)}
  onConfirm={() => setShowSuccess(false)}
  type="success"
  title="Operation Successful"
  message="Your changes have been saved successfully."
  showCancel={false}
/>
```

### Info Alert
```tsx
<AlertConfirm
  isOpen={showInfo}
  onClose={() => setShowInfo(false)}
  onConfirm={() => setShowInfo(false)}
  type="info"
  title="Information"
  message="Please review the changes before proceeding."
  showCancel={false}
/>
```

### With Details
```tsx
<AlertConfirm
  isOpen={showAlert}
  onClose={() => setShowAlert(false)}
  onConfirm={handleConfirm}
  type="delete"
  title="Delete Ticket"
  message="Are you sure you want to delete this ticket?"
  details={
    <div>
      <p><strong>Ticket ID:</strong> {ticket.id}</p>
      <p><strong>Subject:</strong> {ticket.subject}</p>
    </div>
  }
/>
```

## Props

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `isOpen` | `boolean` | Yes | - | Controls visibility |
| `onClose` | `() => void` | Yes | - | Called when closing |
| `onConfirm` | `() => void \| Promise<void>` | Yes | - | Called on confirm |
| `title` | `string` | Yes | - | Alert title |
| `message` | `string` | Yes | - | Alert message |
| `type` | `AlertType` | No | `'info'` | Alert type (determines colors) |
| `confirmText` | `string` | No | Auto | Confirm button text |
| `cancelText` | `string` | No | `'Cancel'` | Cancel button text |
| `isLoading` | `boolean` | No | `false` | Shows loading state |
| `showCancel` | `boolean` | No | `true` | Show/hide cancel button |
| `details` | `React.ReactNode` | No | - | Additional content |

## Features

✅ **Action-dependent colors** - Background automatically changes based on type
✅ **Smooth animations** - Spring-based animations for professional feel
✅ **Loading states** - Built-in loading spinner
✅ **Customizable** - Full control over text and content
✅ **Responsive** - Works on all screen sizes
✅ **Dark mode** - Full dark mode support
✅ **Accessible** - Keyboard navigation and focus management

## Migration Guide

### Replace `window.confirm()`
```tsx
// Old
if (confirm('Are you sure?')) {
  deleteItem();
}

// New
const [showAlert, setShowAlert] = useState(false);
<AlertConfirm
  isOpen={showAlert}
  onClose={() => setShowAlert(false)}
  onConfirm={() => {
    deleteItem();
    setShowAlert(false);
  }}
  type="delete"
  title="Confirm Delete"
  message="Are you sure?"
/>
```

### Replace Custom Dialogs
Replace any custom confirmation dialogs with `AlertConfirm` using the appropriate `type` prop.

