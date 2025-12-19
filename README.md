# PWA Todos

A full-stack Progressive Web App (PWA) for managing todos with offline support, real-time synchronization, and cross-device data consistency.

## Features

- **Progressive Web App**: Install as a native app on any device
- **Offline First**: Full functionality without internet connection
- **Real-time Sync**: Automatic synchronization when network is available
- **Service Worker**: Background sync and offline cache management
- **Cross-Device Sync**: Sync todos across multiple devices using a device ID
- **Local Storage**: IndexedDB for reliable client-side persistence
- **Responsive Design**: Tailwind CSS for mobile-first responsive UI

## Project Structure

```
pwa-todos/
├── pwa-todos-fe/          # React frontend (Vite + TypeScript)
│   ├── src/
│   │   ├── api/           # API client for backend communication
│   │   ├── app/           # React components
│   │   ├── db/            # Dexie database schema
│   │   ├── network/       # Network detection
│   │   ├── services/      # Business logic
│   │   ├── sync/          # Sync engine
│   │   ├── sw/            # Service worker
│   │   └── types/         # TypeScript types
│   └── vite.config.ts     # Vite + PWA configuration
└── pwa-todos-be/          # Node.js/Express backend
    ├── routes/            # API routes
    ├── services/          # Business logic
    ├── db.js              # Database connection
    └── index.js           # Express server
```

## Installation

### Prerequisites

- Node.js 18+
- npm or yarn

### Frontend Setup

```bash
cd pwa-todos-fe
npm install
npm run dev
```

The frontend will be available at `http://localhost:5173` (Vite default)

### Backend Setup

```bash
cd pwa-todos-be
npm install
npm run dev
```

The backend will run on `http://localhost:3001`

### Production Build

```bash
# Frontend
cd pwa-todos-fe
npm run build
npm run preview

# Backend
cd pwa-todos-be
npm start
```

## Key Technologies

### Frontend
- **React 19**: UI framework
- **Vite**: Build tool and dev server
- **TypeScript**: Type safety
- **Tailwind CSS**: Utility-first styling
- **Dexie**: IndexedDB wrapper for offline data persistence
- **Vite PWA Plugin**: PWA capabilities and service worker generation

### Backend
- **Express.js**: Web framework
- **CORS**: Cross-origin resource sharing
- **Node.js ES Modules**: Modern JavaScript

## How It Works

### Offline-First Architecture

1. **Local Storage**: All todos are stored in IndexedDB via Dexie
2. **Pending State**: Changes marked as "PENDING" while offline
3. **Auto Sync**: When network returns, `SyncEngine` automatically syncs changes
4. **Conflict Resolution**: Server is the source of truth for merge conflicts

### Sync Flow

1. App starts → SyncEngine checks network status
2. User goes online → SyncEngine automatically triggers sync
3. Pending todos sent to backend with device ID
4. Backend processes and returns synced todos and server todos
5. Local database updated with sync status and server-side changes
6. UI updates reflect sync status (syncing → synced → failed)

### Network Detection

The app monitors network connectivity and:
- Disables sync when offline
- Queues sync operations
- Automatically triggers sync when connection returns

## Development

### Available Scripts

**Frontend:**
- `npm run dev` - Start dev server
- `npm run build` - Build for production
- `npm run lint` - Run ESLint
- `npm run preview` - Preview production build

**Backend:**
- `npm start` - Start production server
- `npm run dev` - Start with auto-reload

### Code Quality

Frontend uses ESLint with React and TypeScript plugins for code consistency.

## API Endpoints

### `/sync`
**POST** - Sync todos from client to server

Request:
```json
{
  "deviceId": "string",
  "lastSyncedAt": "number",
  "todos": [
    {
      "id": "string",
      "title": "string",
      "completed": "boolean",
      "status": "PENDING|SYNCED|DELETED"
    }
  ]
}
```

Response:
```json
{
  "synced": [{ "id": "string", "serverId": "string" }],
  "serverTodos": [...]
}
```

### `/health`
**GET** - Health check endpoint

## Browser Support

- Chrome/Edge 49+
- Firefox 44+
- Safari 11.1+
- All modern mobile browsers

## PWA Installation

1. Open the app in a supported browser
2. Look for "Install" or "Add to Home Screen" prompt
3. Click to install as a native app

## Future Enhancements

- User authentication and accounts
- Cloud backup
- Collaboration features
- Push notifications
- Recurring todos
- Todo categories/tags

## License

MIT
