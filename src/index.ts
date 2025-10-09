import express from "express";
import cors from "cors";
import { loginUser } from "./controllers/authController";
import { registerUser } from "./controllers/authController";
import kosRouter from './routers/kosRouter'
import userRouter from './routers/userRouter'
import BookRouter from './routers/bookRouter'
import ReviewRouter from './routers/reviewRouter'
import KosImageRouter from './routers/kosImageRouter'
import KosFacilityRouter from './routers/kosFacilityRouter'
import auth from './routers/authRouter'
// import authRouter from './routers/authRouter';
import path from "path";


const PORT: number = 3001;
const app = express();
app.use(cors());
app.use(express.json())
app.use(express.urlencoded({ extended: true }))


app.post('/auth/register', registerUser);
// app.use('/auth', authRouter);
app.post('/login', loginUser);
app.use('/kos', kosRouter)
app.use('/user', userRouter)
app.use('/booking', BookRouter)
app.use('/review', ReviewRouter)
app.use('/kos-image', KosImageRouter)
app.use('/kos-facility', KosFacilityRouter)
app.use('/book', BookRouter)


// app.use('/images', express.static(path.join(__dirname, '..', 'public/images')))
app.use("/uploads", express.static(path.join(__dirname, "..", "public")))
app.use(express.static(path.join(__dirname, '..', 'public')));


app.listen(PORT, () => {
  console.log(`[server]: Server is running at http://localhost:${PORT}`);
});
