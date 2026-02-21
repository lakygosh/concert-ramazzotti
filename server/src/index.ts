import express from 'express';
import cors from 'cors';
import { PORT } from './config';
import concertRoutes from './routes/concerts';
import reservationRoutes from './routes/reservations';
import promoCodeRoutes from './routes/promoCodes';
import { errorHandler } from './middleware/errorHandler';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/concerts', concertRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/promo-codes', promoCodeRoutes);

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
