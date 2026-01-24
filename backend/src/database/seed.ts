import { DataSource } from 'typeorm';
import { Place } from '../entities/place.entity';
import { Space } from '../entities/space.entity';
import { Reservation } from '../entities/reservation.entity';
import { DeviceDesired } from '../entities/device-desired.entity';
import { addDays, setHours, setMinutes } from 'date-fns';

export async function seedDatabase(dataSource: DataSource) {
  const placeRepository = dataSource.getRepository(Place);
  const spaceRepository = dataSource.getRepository(Space);
  const reservationRepository = dataSource.getRepository(Reservation);
  const deviceDesiredRepository = dataSource.getRepository(DeviceDesired);

  console.log('🌱 Starting database seeding...');

  // Clear existing data (only if there's data to delete)
  const existingReservations = await reservationRepository.count();
  const existingDevices = await deviceDesiredRepository.count();
  const existingSpaces = await spaceRepository.count();
  const existingPlaces = await placeRepository.count();

  if (existingReservations > 0) {
    await reservationRepository
      .createQueryBuilder()
      .delete()
      .execute();
  }
  if (existingDevices > 0) {
    await deviceDesiredRepository
      .createQueryBuilder()
      .delete()
      .execute();
  }
  if (existingSpaces > 0) {
    await spaceRepository
      .createQueryBuilder()
      .delete()
      .execute();
  }
  if (existingPlaces > 0) {
    await placeRepository
      .createQueryBuilder()
      .delete()
      .execute();
  }

  // Create Places
  const places = [
    {
      name: 'Tech Hub Downtown',
      location: '123 Main Street, Downtown',
      latitude: 40.7128,
      longitude: -74.0060,
      timezone: 'America/New_York',
    },
    {
      name: 'Innovation Center',
      location: '456 Innovation Ave, Business District',
      latitude: 40.7589,
      longitude: -73.9851,
      timezone: 'America/New_York',
    },
    {
      name: 'CoWorking Space North',
      location: '789 North Boulevard',
      latitude: 40.7614,
      longitude: -73.9776,
      timezone: 'America/New_York',
    },
  ];

  const savedPlaces = await placeRepository.save(places);
  console.log(`✅ Created ${savedPlaces.length} places`);

  // Create Spaces for each place
  const spacesData = [
    // Tech Hub Downtown
    {
      placeId: savedPlaces[0].id,
      name: 'Conference Room A',
      reference: 'Floor 3, Room 301',
      capacity: 10,
      description: 'Modern conference room with video conferencing equipment and whiteboard.',
      workingHoursStart: '08:00',
      workingHoursEnd: '18:00',
    },
    {
      placeId: savedPlaces[0].id,
      name: 'Conference Room B',
      reference: 'Floor 3, Room 302',
      capacity: 8,
      description: 'Smaller meeting room perfect for team discussions.',
      workingHoursStart: '08:00',
      workingHoursEnd: '18:00',
    },
    {
      placeId: savedPlaces[0].id,
      name: 'Open Workspace Area',
      reference: 'Floor 2, Open Space',
      capacity: 20,
      description: 'Large open workspace with individual desks and collaboration areas.',
      workingHoursStart: '07:00',
      workingHoursEnd: '20:00',
    },
    // Innovation Center
    {
      placeId: savedPlaces[1].id,
      name: 'Executive Suite',
      reference: 'Floor 5, Suite 501',
      capacity: 6,
      description: 'Premium executive meeting room with panoramic city views.',
      workingHoursStart: '09:00',
      workingHoursEnd: '17:00',
    },
    {
      placeId: savedPlaces[1].id,
      name: 'Training Room',
      reference: 'Floor 4, Room 401',
      capacity: 25,
      description: 'Large training room with projector and seating for presentations.',
      workingHoursStart: '08:00',
      workingHoursEnd: '18:00',
    },
    {
      placeId: savedPlaces[1].id,
      name: 'Quiet Zone',
      reference: 'Floor 3, Room 305',
      capacity: 12,
      description: 'Quiet workspace for focused individual work.',
      workingHoursStart: '08:00',
      workingHoursEnd: '18:00',
    },
    // CoWorking Space North
    {
      placeId: savedPlaces[2].id,
      name: 'Collaboration Hub',
      reference: 'Main Floor, Hub Area',
      capacity: 15,
      description: 'Flexible space for team collaboration and brainstorming sessions.',
      workingHoursStart: '07:00',
      workingHoursEnd: '22:00',
    },
    {
      placeId: savedPlaces[2].id,
      name: 'Phone Booth 1',
      reference: 'Main Floor, Near Entrance',
      capacity: 1,
      description: 'Private phone booth for calls and video meetings.',
      workingHoursStart: '00:00',
      workingHoursEnd: '23:59',
    },
    {
      placeId: savedPlaces[2].id,
      name: 'Phone Booth 2',
      reference: 'Main Floor, Near Kitchen',
      capacity: 1,
      description: 'Private phone booth for calls and video meetings.',
      workingHoursStart: '00:00',
      workingHoursEnd: '23:59',
    },
  ];

  const savedSpaces = await spaceRepository.save(spacesData);
  console.log(`✅ Created ${savedSpaces.length} spaces`);

  // Create Device Desired configurations
  const deviceDesiredData = savedSpaces.map((space) => ({
    spaceId: space.id,
    samplingIntervalSec: 10,
    co2AlertThreshold: 1000,
  }));

  await deviceDesiredRepository.save(deviceDesiredData);
  console.log(`✅ Created ${deviceDesiredData.length} device desired configurations`);

  // Create Reservations
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  
  const reservationsData = [
    // Today's reservations
    {
      spaceId: savedSpaces[0].id,
      placeId: savedPlaces[0].id,
      clientEmail: 'john.doe@example.com',
      reservationDate: today,
      startTime: setMinutes(setHours(today, 9), 0),
      endTime: setMinutes(setHours(today, 11), 0),
    },
    {
      spaceId: savedSpaces[0].id,
      placeId: savedPlaces[0].id,
      clientEmail: 'jane.smith@example.com',
      reservationDate: today,
      startTime: setMinutes(setHours(today, 14), 0),
      endTime: setMinutes(setHours(today, 16), 0),
    },
    {
      spaceId: savedSpaces[1].id,
      placeId: savedPlaces[1].id,
      clientEmail: 'bob.wilson@example.com',
      reservationDate: today,
      startTime: setMinutes(setHours(today, 10), 0),
      endTime: setMinutes(setHours(today, 12), 0),
    },
    // Tomorrow's reservations
    {
      spaceId: savedSpaces[2].id,
      placeId: savedPlaces[2].id,
      clientEmail: 'alice.brown@example.com',
      reservationDate: addDays(today, 1),
      startTime: setMinutes(setHours(addDays(today, 1), 9), 0),
      endTime: setMinutes(setHours(addDays(today, 1), 13), 0),
    },
    {
      spaceId: savedSpaces[3].id,
      placeId: savedPlaces[1].id,
      clientEmail: 'charlie.davis@example.com',
      reservationDate: addDays(today, 1),
      startTime: setMinutes(setHours(addDays(today, 1), 14), 0),
      endTime: setMinutes(setHours(addDays(today, 1), 17), 0),
    },
    // Next week reservations
    {
      spaceId: savedSpaces[4].id,
      placeId: savedPlaces[1].id,
      clientEmail: 'diana.miller@example.com',
      reservationDate: addDays(today, 7),
      startTime: setMinutes(setHours(addDays(today, 7), 10), 0),
      endTime: setMinutes(setHours(addDays(today, 7), 12), 0),
    },
    {
      spaceId: savedSpaces[5].id,
      placeId: savedPlaces[1].id,
      clientEmail: 'john.doe@example.com',
      reservationDate: addDays(today, 7),
      startTime: setMinutes(setHours(addDays(today, 7), 14), 0),
      endTime: setMinutes(setHours(addDays(today, 7), 16), 0),
    },
  ];

  const savedReservations = await reservationRepository.save(reservationsData);
  console.log(`✅ Created ${savedReservations.length} reservations`);

  console.log('✨ Database seeding completed successfully!');
  console.log('\n📊 Summary:');
  console.log(`   - Places: ${savedPlaces.length}`);
  console.log(`   - Spaces: ${savedSpaces.length}`);
  console.log(`   - Reservations: ${savedReservations.length}`);
  console.log(`   - Device Configurations: ${deviceDesiredData.length}`);
}
