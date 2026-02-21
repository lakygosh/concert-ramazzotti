import { Router, Request, Response, NextFunction } from 'express';
import { getAllConcerts, getConcertById } from '../services/concertService';

const router = Router();

router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const concerts = await getAllConcerts();
    res.json(concerts);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const concert = await getConcertById(req.params.id as string);
    res.json(concert);
  } catch (err) {
    next(err);
  }
});

export default router;
