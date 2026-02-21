import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate';
import {
  createReservation,
  lookupReservation,
  modifyReservation,
  cancelReservation,
} from '../services/reservationService';

const router = Router();

const createSchema = z.object({
  concertId: z.string().uuid(),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  company: z.string().optional(),
  addressLine1: z.string().min(1, 'Address is required'),
  addressLine2: z.string().optional(),
  postalCode: z.string().min(1, 'Postal code is required'),
  city: z.string().min(1, 'City is required'),
  country: z.string().min(1, 'Country is required'),
  email: z.string().email('Invalid email'),
  confirmEmail: z.string().email('Invalid email'),
  tickets: z.array(z.object({
    zoneId: z.string().uuid(),
    quantity: z.number().int().min(0),
  })).min(1, 'At least one ticket selection required'),
  promoCode: z.string().optional(),
}).refine((data) => data.email === data.confirmEmail, {
  message: 'Emails do not match',
  path: ['confirmEmail'],
});

const lookupSchema = z.object({
  token: z.string().uuid('Invalid reservation token'),
  email: z.string().email('Invalid email'),
});

const modifySchema = z.object({
  email: z.string().email('Invalid email'),
  tickets: z.array(z.object({
    zoneId: z.string().uuid(),
    quantity: z.number().int().min(0),
  })).min(1),
});

const cancelSchema = z.object({
  email: z.string().email('Invalid email'),
});

router.post('/', validate(createSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await createReservation(req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

router.post('/lookup', validate(lookupSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await lookupReservation(req.body.token, req.body.email);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.patch('/:token', validate(modifySchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await modifyReservation(req.params.token as string, req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.delete('/:token', validate(cancelSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    await cancelReservation(req.params.token as string, req.body.email);
    res.json({ message: 'Reservation cancelled successfully' });
  } catch (err) {
    next(err);
  }
});

export default router;
