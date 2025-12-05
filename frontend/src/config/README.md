# API Configuration

This directory contains global configuration for API endpoints.

## API URL Configuration

The API base URL is configured in `api.js`. You can update it in two ways:

### Method 1: Environment Variable (Recommended)

Create a `.env.local` file in the `frontend` directory:

```env
VITE_API_URL=http://localhost:5000
```

For production:
```env
VITE_API_URL=https://api.yourdomain.com
```

### Method 2: Direct Edit

Edit `frontend/src/config/api.js` and change the default value:

```javascript
export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
```

Change `"http://localhost:5000"` to your desired API URL.

## Usage

Import the API configuration in your components:

```javascript
import { API_ENDPOINTS, API_URL } from "@/config/api";

// Use predefined endpoints
fetch(API_ENDPOINTS.AUTH.LOGIN, { ... });

// Or use the base URL
fetch(`${API_URL}/api/your-endpoint`, { ... });
```

## Adding New Endpoints

To add new API endpoints, update `API_ENDPOINTS` in `api.js`:

```javascript
export const API_ENDPOINTS = {
  AUTH: {
    // ... existing endpoints
  },
  YOUR_FEATURE: {
    LIST: `${API_URL}/api/your-feature`,
    DETAIL: (id) => `${API_URL}/api/your-feature/${id}`,
  },
};
```





