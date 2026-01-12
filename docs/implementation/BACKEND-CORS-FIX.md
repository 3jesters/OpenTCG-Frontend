# 🔧 Quick Fix: Backend CORS Configuration

## ❌ **Current Issue**

Frontend at `http://localhost:3001` cannot access backend at `http://localhost:3000` due to CORS policy.

---

## ✅ **Quick Fix (5 minutes)**

### Add this to your backend `main.ts`:

```typescript
// backend/src/main.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Set API prefix
  app.setGlobalPrefix('api/v1');
  
  // 👇 ADD THIS: Enable CORS for frontend
  app.enableCors({
    origin: 'http://localhost:3001',  // Frontend URL
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
  });
  
  await app.listen(3000);
  console.log('🚀 Backend running on http://localhost:3000');
  console.log('✅ CORS enabled for: http://localhost:3001');
}
bootstrap();
```

### Then restart your backend:

```bash
cd backend
npm run start:dev
```

---

## ✅ **Expected Result**

**Backend logs should show:**
```
🚀 Backend running on http://localhost:3000
✅ CORS enabled for: http://localhost:3001
```

**Frontend should now work:**
```
✅ No CORS errors in browser console
✅ API calls succeed
✅ Data loads correctly
```

---

## 🧪 **Test It**

1. Start backend with CORS fix
2. Visit `http://localhost:3001/sets` in browser
3. Open DevTools → Console
4. Should see NO CORS errors
5. Should see sets loading

---

## 📚 **More Details**

See `app/docs/CORS-SETUP.md` for:
- Production configuration
- Environment-based setup
- Debugging tips
- Alternative solutions

---

**This is the ONLY backend change needed for the frontend to work!** 🎉

