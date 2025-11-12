import express from "express";
import cors from "cors";
import kosRouter from './routers/kosRouter'
import userRouter from './routers/userRouter'
import BookRouter from './routers/bookRouter'
import ReviewRouter from './routers/reviewRouter'
import KosImageRouter from './routers/kosImageRouter'
import KosFacilityRouter from './routers/kosFacilityRouter'
import authRouter from './routers/authRouter'
import path from "path";


const PORT = Number(process.env.PORT) || 3000;
const app = express();
app.use(cors());
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Lightweight request logger to help debug routing/auth issues
app.use((req, res, next) => {
  const started = Date.now();
  res.on('finish', () => {
    const ms = Date.now() - started;
    // Example: GET /kos -> 200 (12ms)
    console.log(`${req.method} ${req.originalUrl} -> ${res.statusCode} (${ms}ms)`);
  });
  next();
});

// Health check endpoint (useful to verify you're hitting this backend)
app.get('/_health', (_req, res) => {
  res.json({
    ok: true,
    port: PORT,
    publicRoutes: [
      'GET /kos',
      'GET /kos/filter',
      'GET /kos/:id',
      'GET /review/kos/:id',
      'GET /kos-image/:id',
      'GET /kos-facility/:id'
    ],
    protectedRoutes: [
      'POST /kos (OWNER)',
      'PUT /kos/:id (OWNER)',
      'DELETE /kos/:id (OWNER)',
      'POST /review (SOCIETY)',
      'PUT /review/:id/reply (OWNER)',
      'POST /booking (SOCIETY)',
      'GET /booking/my (SOCIETY)',
      'GET /booking/kos (OWNER)',
      'PATCH /booking/:id/status (OWNER)',
      'DELETE /booking/:id (SOCIETY)'
    ]
  })
})

// Auth routes
app.use('/auth', authRouter);
app.use('/kos', kosRouter)
app.use('/user', userRouter)
app.use('/booking', BookRouter)
app.use('/review', ReviewRouter)
app.use('/kos-image', KosImageRouter)
app.use('/kos-facility', KosFacilityRouter)


// app.use('/images', express.static(path.join(__dirname, '..', 'public/images')))
app.use("/uploads", express.static(path.join(__dirname, "..", "public")))
app.use(express.static(path.join(__dirname, '..', 'public')));


app.listen(PORT, () => {
  console.log(`[server]: Server is running at http://localhost:${PORT}`);
});
