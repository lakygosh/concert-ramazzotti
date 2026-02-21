// ---- Concert ----

export interface Concert {
  id: string;
  title: string;
  artist: string;
  city: string;
  venue: string;
  date: string;
  description: string | null;
  image_url: string | null;
  early_bird_deadline: string;
  created_at: string;
}

export interface SeatingZone {
  id: string;
  concert_id: string;
  name: string;
  price: number;
  total_seats: number;
  available_seats: number;
}

export interface ConcertDetail extends Concert {
  zones: SeatingZone[];
}

// ---- Reservation ----

export interface TicketSelection {
  zoneId: string;
  quantity: number;
}

export interface CreateReservationRequest {
  concertId: string;
  firstName: string;
  lastName: string;
  company?: string;
  addressLine1: string;
  addressLine2?: string;
  postalCode: string;
  city: string;
  country: string;
  email: string;
  confirmEmail: string;
  tickets: TicketSelection[];
  promoCode?: string;
}

export interface ModifyReservationRequest {
  email: string;
  tickets: TicketSelection[];
}

export interface CancelReservationRequest {
  email: string;
}

export interface LookupReservationRequest {
  token: string;
  email: string;
}

export interface ReservedTicket {
  id: string;
  zone_id: string;
  zone_name: string;
  unit_price: number;
  is_discounted: boolean;
}

export interface Reservation {
  id: string;
  token: string;
  concert_id: string;
  first_name: string;
  last_name: string;
  company: string | null;
  address_line_1: string;
  address_line_2: string | null;
  postal_code: string;
  city: string;
  country: string;
  email: string;
  status: 'active' | 'cancelled';
  subtotal: number;
  quantity_discount: number;
  early_bird_applied: boolean;
  early_bird_discount: number;
  promo_discount: number;
  total: number;
  gift_earned: boolean;
  created_at: string;
  updated_at: string;
}

export interface ReservationResponse extends Reservation {
  tickets: ReservedTicket[];
  promo_code: string | null;
  promo_code_status: 'unused' | 'used' | 'invalid' | null;
}

// ---- Promo Code ----

export interface PromoCode {
  id: string;
  code: string;
  originating_reservation_id: string;
  redeeming_reservation_id: string | null;
  status: 'unused' | 'used' | 'invalid';
  created_at: string;
}

export interface ValidatePromoRequest {
  code: string;
  concertId: string;
}

export interface ValidatePromoResponse {
  valid: boolean;
  discountPct: number;
}

// ---- Discount Calculation ----

export interface PriceBreakdown {
  subtotal: number;
  quantityDiscount: number;
  earlyBirdDiscount: number;
  promoDiscount: number;
  total: number;
  ticketDetails: {
    zoneId: string;
    unitPrice: number;
    isDiscounted: boolean;
  }[];
}

// ---- API Error ----

export interface ApiError {
  error: string;
  details?: string;
}
