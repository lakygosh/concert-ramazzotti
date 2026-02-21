import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate';
import { validatePromoCode } from '../services/promoCodeService';

const router = Router();

const validateSchema = z.object({
  code: z.string().min(1, 'Promo code is required'),
  concertId: z.string().uuid(),
});

router.post('/validate', validate(validateSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { valid, discountPct } = await validatePromoCode(req.body.code, req.body.concertId);
    res.json({ valid, discountPct });
  } catch (err) {
    next(err);
  }
});

export default router;
