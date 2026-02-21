import { supabase } from '../config';
import { Concert, ConcertDetail, SeatingZone } from '@concert/shared';
import { AppError } from '../middleware/errorHandler';

export async function getAllConcerts(): Promise<Concert[]> {
  const { data, error } = await supabase
    .from('concerts')
    .select('*')
    .order('date', { ascending: true });

  if (error) throw new AppError(500, 'Failed to fetch concerts', error.message);
  return data || [];
}

export async function getConcertById(id: string): Promise<ConcertDetail> {
  const { data: concert, error: concertError } = await supabase
    .from('concerts')
    .select('*')
    .eq('id', id)
    .single();

  if (concertError || !concert) {
    throw new AppError(404, 'Concert not found');
  }

  const { data: zones, error: zonesError } = await supabase
    .from('seating_zones')
    .select('*')
    .eq('concert_id', id)
    .order('price', { ascending: false });

  if (zonesError) throw new AppError(500, 'Failed to fetch zones', zonesError.message);

  return { ...concert, zones: zones || [] } as ConcertDetail;
}

export async function getZonesForConcert(concertId: string): Promise<SeatingZone[]> {
  const { data, error } = await supabase
    .from('seating_zones')
    .select('*')
    .eq('concert_id', concertId);

  if (error) throw new AppError(500, 'Failed to fetch zones', error.message);
  return data || [];
}
