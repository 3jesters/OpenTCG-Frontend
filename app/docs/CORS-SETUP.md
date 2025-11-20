# OpenTCG - CORS Setup Guide

## ❌ **Issue: CORS Error**

The frontend (`http://localhost:3001`) is being blocked by the backend (`http://localhost:3000`) due to CORS (Cross-Origin Resource Sharing) policy.

---

## 🔍 **What's Happening**

```
Frontend (http://localhost:3001)
    ↓
    API Request: GET http://localhost:3000/api/v1/cards/sets
    ↓
Backend (http://localhost:3000)
    ↓
❌ CORS Error: Origin 'http://localhost:3001' is not allowed
```

**Error in Browser Console:**
```
Access to XMLHttpRequest at 'http://localhost:3000/api/v1/cards/sets' 
from origin 'http://localhost:3001' has been blocked by CORS policy: 
No 'Access-Control-Allow-Origin' header is present on the requested resource.
```

---

## ✅ **Solution: Configure Backend CORS**

The backend needs to allow requests from `http://localhost:3001`.

### For NestJS Backend:

#### Option 1: Enable CORS in `main.ts`

```typescript
// backend/src/main.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Enable CORS
  app.enableCors({
    origin: 'http://localhost:3001',  // Frontend URL
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
  });
  
  await app.listen(3000);
}
bootstrap();
```

#### Option 2: Enable CORS for Multiple Origins

```typescript
// backend/src/main.ts
app.enableCors({
  origin: [
    'http://localhost:3001',      // Development frontend
    'http://localhost:3000',      // If backend serves frontend
    'https://yourdomain.com',     // Production frontend
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
});
```

#### Option 3: Enable CORS for All Origins (Development Only)

```typescript
// backend/src/main.ts
// ⚠️ WARNING: Only use in development!
app.enableCors({
  origin: true,  // Allow all origins
  credentials: true,
});
```

---

## 🔧 **Quick Fix for NestJS**

Add this to your `main.ts`:

```typescript
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Set global prefix
  app.setGlobalPrefix('api/v1');
  
  // 👇 Add this CORS configuration
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3001',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
  });
  
  await app.listen(3000);
  console.log('Backend running on http://localhost:3000');
  console.log('CORS enabled for: http://localhost:3001');
}
bootstrap();
```

---

## 🌍 **Environment-Based CORS**

Create a `.env` file in backend:

```bash
# backend/.env
FRONTEND_URL=http://localhost:3001
PORT=3000
```

Then use in `main.ts`:

```typescript
import { ConfigModule } from '@nestjs/config';

app.enableCors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3001',
  credentials: true,
});
```

---

## 🧪 **Testing CORS Setup**

### 1. Restart Backend

After adding CORS configuration:

```bash
cd backend
npm run start:dev
```

### 2. Check Backend Logs

Should see:
```
Backend running on http://localhost:3000
CORS enabled for: http://localhost:3001
```

### 3. Test from Frontend

```bash
cd app
npm start
```

Navigate to `http://localhost:3001/sets` and check:
- ✅ No CORS error in console
- ✅ API call succeeds
- ✅ Sets data displayed

### 4. Verify with cURL

```bash
curl -i 'http://localhost:3000/api/v1/cards/sets' \
  -H 'Origin: http://localhost:3001'
```

**Expected Response Headers:**
```
HTTP/1.1 200 OK
Access-Control-Allow-Origin: http://localhost:3001
Access-Control-Allow-Credentials: true
Content-Type: application/json
...
```

---

## 📋 **CORS Headers Explained**

| Header | Purpose |
|--------|---------|
| `Access-Control-Allow-Origin` | Specifies which origins can access |
| `Access-Control-Allow-Credentials` | Allows cookies/auth headers |
| `Access-Control-Allow-Methods` | Specifies allowed HTTP methods |
| `Access-Control-Allow-Headers` | Specifies allowed request headers |
| `Access-Control-Max-Age` | Cache preflight response time |

---

## 🚀 **Production CORS Setup**

For production, **NEVER** use `origin: true`. Always specify exact origins:

```typescript
// backend/src/main.ts
const allowedOrigins = [
  process.env.FRONTEND_URL,           // Main frontend
  'https://www.yourdomain.com',       // WWW version
  'https://yourdomain.com',           // Non-WWW version
];

app.enableCors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps or Postman)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  maxAge: 3600, // Cache preflight for 1 hour
});
```

---

## 🛠️ **Alternative: Proxy Setup (Frontend)**

If you can't modify the backend, you can use a proxy in the frontend.

### Create React App Proxy

Add to `app/package.json`:

```json
{
  "name": "app",
  "proxy": "http://localhost:3000",
  ...
}
```

Then update API base URL in `app/src/shared/constants/api.ts`:

```typescript
// Instead of absolute URL:
// export const API_BASE_URL = 'http://localhost:3000/api/v1';

// Use relative URL (will proxy through CRA dev server):
export const API_BASE_URL = '/api/v1';
```

**Restart frontend:**
```bash
cd app
npm start
```

**How it works:**
```
Browser → http://localhost:3001/api/v1/cards/sets
           ↓ (proxied by CRA dev server)
Backend ← http://localhost:3000/api/v1/cards/sets
```

**⚠️ Note:** This only works in development. Production needs real CORS.

---

## 📊 **Comparison: CORS vs Proxy**

| Approach | Pros | Cons |
|----------|------|------|
| **Backend CORS** | ✅ Works in production<br>✅ Proper solution<br>✅ Industry standard | ❌ Requires backend access |
| **Frontend Proxy** | ✅ Quick fix<br>✅ No backend changes | ❌ Dev only<br>❌ Doesn't work in production<br>❌ Hides the issue |

**Recommendation:** Fix CORS on the backend (proper solution)

---

## 🔍 **Debugging CORS Issues**

### Check Browser Network Tab

1. Open DevTools → Network
2. Find the failed request
3. Click on it
4. Check **Response Headers**

**If CORS is NOT configured:**
```
❌ No Access-Control-Allow-Origin header
```

**If CORS IS configured:**
```
✅ Access-Control-Allow-Origin: http://localhost:3001
✅ Access-Control-Allow-Credentials: true
```

### Check Preflight Requests

For POST/PUT/DELETE, browser sends OPTIONS request first:

```
OPTIONS /api/v1/cards/load
Origin: http://localhost:3001
```

Backend must respond:
```
200 OK
Access-Control-Allow-Origin: http://localhost:3001
Access-Control-Allow-Methods: GET, POST, PUT, DELETE
Access-Control-Allow-Headers: Content-Type, Authorization
```

---

## 📝 **Summary**

### The Issue:
- Frontend runs on `http://localhost:3001`
- Backend runs on `http://localhost:3000`
- Different ports = different origins = CORS required

### The Solution:
1. **Backend:** Add `app.enableCors()` in `main.ts`
2. **Specify origin:** `http://localhost:3001`
3. **Restart backend**
4. **Test from frontend**

### Minimal Backend Fix:

```typescript
// backend/src/main.ts
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api/v1');
  
  // 👇 Add this line
  app.enableCors({ origin: 'http://localhost:3001', credentials: true });
  
  await app.listen(3000);
}
```

**That's it! CORS error should be gone.** ✅

---

## 🆘 **Still Having Issues?**

### Checklist:

- [ ] Backend has CORS enabled with correct origin
- [ ] Backend is running on port 3000
- [ ] Frontend is running on port 3001
- [ ] Backend was restarted after CORS changes
- [ ] No typos in origin URL (check trailing slash)
- [ ] Browser cache cleared (Ctrl+Shift+R)
- [ ] Check browser console for actual error message
- [ ] Check backend logs for errors

### Common Mistakes:

❌ `origin: 'http://localhost:3001/'` (trailing slash)  
✅ `origin: 'http://localhost:3001'` (no trailing slash)

❌ Backend not restarted after changes  
✅ Restart: `npm run start:dev`

❌ Wrong port number  
✅ Verify: Frontend = 3001, Backend = 3000

---

**Once CORS is fixed on the backend, the SetBrowserPage will work perfectly!** 🎉

