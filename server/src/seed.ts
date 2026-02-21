import { supabase } from './config';

async function seed() {
  console.log('Seeding database...');

  // Check if concert already exists
  const { data: existing } = await supabase
    .from('concerts')
    .select('id')
    .eq('id', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890')
    .single();

  if (existing) {
    console.log('Seed data already exists. Skipping.');
    return;
  }

  // Insert concert
  const { error: concertError } = await supabase.from('concerts').insert({
    id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    title: 'Eros Ramazzotti - Battito Infinito World Tour',
    artist: 'Eros Ramazzotti',
    city: 'Belgrade',
    venue: 'Stark Arena',
    date: '2026-06-15T20:00:00Z',
    description:
      'Experience the magic of Eros Ramazzotti live in Belgrade! The Italian superstar brings his "Battito Infinito World Tour" to Stark Arena for an unforgettable evening of timeless hits and new favorites. From "Più Bella Cosa" to "Se Bastasse Una Canzone", prepare for a night of pure Italian passion and musical excellence.',
    early_bird_deadline: '2026-04-01T23:59:59Z',
    image_url: null,
  });

  if (concertError) {
    console.error('Failed to insert concert:', concertError.message);
    return;
  }

  // Insert zones
  const { error: zonesError } = await supabase.from('seating_zones').insert([
    {
      concert_id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
      name: 'VIP',
      price: 3000.0,
      total_seats: 30,
      available_seats: 30,
    },
    {
      concert_id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
      name: 'Parterre',
      price: 1500.0,
      total_seats: 100,
      available_seats: 100,
    },
    {
      concert_id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
      name: 'Balcony',
      price: 800.0,
      total_seats: 200,
      available_seats: 200,
    },
    {
      concert_id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
      name: 'Standing',
      price: 500.0,
      total_seats: 150,
      available_seats: 150,
    },
  ]);

  if (zonesError) {
    console.error('Failed to insert zones:', zonesError.message);
    return;
  }

  console.log('Seed completed successfully!');
}

seed().catch(console.error);
