import { DataSource } from 'typeorm';
import { Place } from '../entities/place.entity';
import { Space } from '../entities/space.entity';
import { Reservation } from '../entities/reservation.entity';
import { DeviceDesired } from '../entities/device-desired.entity';
import { DeviceReported } from '../entities/device-reported.entity';
import { TelemetryAggregation } from '../entities/telemetry-aggregation.entity';
import { Alert } from '../entities/alert.entity';
import { addDays, setHours, setMinutes } from 'date-fns';

export async function seedDatabase(dataSource: DataSource) {
  const placeRepository = dataSource.getRepository(Place);
  const spaceRepository = dataSource.getRepository(Space);
  const reservationRepository = dataSource.getRepository(Reservation);
  const deviceDesiredRepository = dataSource.getRepository(DeviceDesired);
  const deviceReportedRepository = dataSource.getRepository(DeviceReported);
  const telemetryRepository = dataSource.getRepository(TelemetryAggregation);
  const alertRepository = dataSource.getRepository(Alert);

  console.log('🌱 Starting database seeding...');

  // Clear existing data in correct order (respecting foreign key constraints)
  // Delete child tables first, then parent tables
  
  if (await alertRepository.count() > 0) {
    await alertRepository.createQueryBuilder().delete().execute();
    console.log('✅ Cleared alerts');
  }
  
  if (await telemetryRepository.count() > 0) {
    await telemetryRepository.createQueryBuilder().delete().execute();
    console.log('✅ Cleared telemetry aggregations');
  }
  
  if (await deviceReportedRepository.count() > 0) {
    await deviceReportedRepository.createQueryBuilder().delete().execute();
    console.log('✅ Cleared device reported');
  }
  
  if (await reservationRepository.count() > 0) {
    await reservationRepository.createQueryBuilder().delete().execute();
    console.log('✅ Cleared reservations');
  }
  
  if (await deviceDesiredRepository.count() > 0) {
    await deviceDesiredRepository.createQueryBuilder().delete().execute();
    console.log('✅ Cleared device desired');
  }
  
  if (await spaceRepository.count() > 0) {
    await spaceRepository.createQueryBuilder().delete().execute();
    console.log('✅ Cleared spaces');
  }
  
  if (await placeRepository.count() > 0) {
    await placeRepository.createQueryBuilder().delete().execute();
    console.log('✅ Cleared places');
  }

  // Create Places
  const places = [
    {
      name: 'Coworking Central',
      location: 'Av. Balboa, Edificio Torre Balboa, Piso 15, Panamá',
      latitude: 8.9824,
      longitude: -79.5199,
      timezone: 'America/Panama',
    },
    {
      name: 'Espacio Colaborativo Norte',
      location: 'Calle 50, Edificio Business Center, Piso 8, San Francisco',
      latitude: 8.9907,
      longitude: -79.5190,
      timezone: 'America/Panama',
    },
    {
      name: 'Hub de Innovación',
      location: 'Costa del Este, Edificio Innovation Tower, Piso 12, Panamá',
      latitude: 8.9991,
      longitude: -79.5034,
      timezone: 'America/Panama',
    },
  ];

  const savedPlaces = await placeRepository.save(places);
  console.log(`✅ Created ${savedPlaces.length} places`);

  // Create Spaces for each place
  const spacesData = [
    // Coworking Central
    {
      placeId: savedPlaces[0].id,
      name: 'Sala de Reuniones A',
      reference: 'Piso 3, Sala 301',
      capacity: 12,
      description: 'Sala moderna equipada con proyector, pantalla táctil y sistema de videoconferencia. Ideal para presentaciones y reuniones de equipo.',
      workingHoursStart: '08:00',
      workingHoursEnd: '20:00',
    },
    {
      placeId: savedPlaces[0].id,
      name: 'Sala de Reuniones B',
      reference: 'Piso 3, Sala 302',
      capacity: 8,
      description: 'Sala acogedora perfecta para reuniones pequeñas y sesiones de brainstorming. Incluye pizarra y pantalla.',
      workingHoursStart: '08:00',
      workingHoursEnd: '20:00',
    },
    {
      placeId: savedPlaces[0].id,
      name: 'Sala de Reuniones C',
      reference: 'Piso 3, Sala 303',
      capacity: 6,
      description: 'Sala íntima para reuniones ejecutivas y entrevistas. Ambiente profesional con mobiliario de alta calidad.',
      workingHoursStart: '09:00',
      workingHoursEnd: '19:00',
    },
    {
      placeId: savedPlaces[0].id,
      name: 'Oficina Privada 1',
      reference: 'Piso 2, Oficina 201',
      capacity: 2,
      description: 'Oficina privada con escritorio, silla ergonómica y almacenamiento. Perfecta para trabajo individual o en pareja.',
      workingHoursStart: '07:00',
      workingHoursEnd: '22:00',
    },
    {
      placeId: savedPlaces[0].id,
      name: 'Oficina Privada 2',
      reference: 'Piso 2, Oficina 202',
      capacity: 4,
      description: 'Oficina privada amplia con espacio para equipo pequeño. Incluye mobiliario moderno y área de descanso.',
      workingHoursStart: '07:00',
      workingHoursEnd: '22:00',
    },
    {
      placeId: savedPlaces[0].id,
      name: 'Área Compartida Principal',
      reference: 'Piso 1, Área Central',
      capacity: 24,
      description: 'Espacio abierto con mesas compartidas, sillas ergonómicas y puntos de carga. Ambiente colaborativo y dinámico.',
      workingHoursStart: '06:00',
      workingHoursEnd: '23:00',
    },
    // Espacio Colaborativo Norte
    {
      placeId: savedPlaces[1].id,
      name: 'Sala de Capacitación',
      reference: 'Piso 4, Sala 401',
      capacity: 30,
      description: 'Amplia sala de capacitación con proyector 4K, sistema de audio y asientos cómodos. Ideal para talleres y presentaciones.',
      workingHoursStart: '08:00',
      workingHoursEnd: '18:00',
    },
    {
      placeId: savedPlaces[1].id,
      name: 'Sala de Juntas Ejecutiva',
      reference: 'Piso 5, Sala 501',
      capacity: 10,
      description: 'Sala ejecutiva premium con vista panorámica, mobiliario de lujo y tecnología de última generación.',
      workingHoursStart: '09:00',
      workingHoursEnd: '18:00',
    },
    {
      placeId: savedPlaces[1].id,
      name: 'Zona Silenciosa',
      reference: 'Piso 3, Área Silenciosa',
      capacity: 16,
      description: 'Espacio tranquilo diseñado para trabajo concentrado. Ambiente silencioso con iluminación natural y escritorios individuales.',
      workingHoursStart: '07:00',
      workingHoursEnd: '21:00',
    },
    {
      placeId: savedPlaces[1].id,
      name: 'Oficina Privada Premium',
      reference: 'Piso 5, Oficina 502',
      capacity: 6,
      description: 'Oficina privada de lujo con sala de juntas integrada, cocineta y área de descanso. Perfecta para equipos pequeños.',
      workingHoursStart: '08:00',
      workingHoursEnd: '20:00',
    },
    {
      placeId: savedPlaces[1].id,
      name: 'Hub de Colaboración',
      reference: 'Piso 2, Hub Central',
      capacity: 18,
      description: 'Espacio flexible para colaboración con mesas modulares, pizarras móviles y tecnología de presentación inalámbrica.',
      workingHoursStart: '07:00',
      workingHoursEnd: '22:00',
    },
    // Hub de Innovación
    {
      placeId: savedPlaces[2].id,
      name: 'Sala de Reuniones Innovación',
      reference: 'Planta Baja, Sala 101',
      capacity: 14,
      description: 'Sala moderna con tecnología de realidad aumentada, pantallas interactivas y diseño inspirador para sesiones creativas.',
      workingHoursStart: '08:00',
      workingHoursEnd: '20:00',
    },
    {
      placeId: savedPlaces[2].id,
      name: 'Oficina Privada Estándar',
      reference: 'Piso 1, Oficina 105',
      capacity: 3,
      description: 'Oficina privada funcional con escritorio, silla ergonómica y espacio de almacenamiento. Ideal para freelancers.',
      workingHoursStart: '07:00',
      workingHoursEnd: '22:00',
    },
    {
      placeId: savedPlaces[2].id,
      name: 'Área de Trabajo Compartida',
      reference: 'Piso 1, Área Abierta',
      capacity: 20,
      description: 'Espacio compartido con mesas calientes, sillas ergonómicas y ambiente colaborativo. WiFi de alta velocidad.',
      workingHoursStart: '06:00',
      workingHoursEnd: '23:00',
    },
    {
      placeId: savedPlaces[2].id,
      name: 'Cabina Telefónica 1',
      reference: 'Planta Baja, Cerca de Recepción',
      capacity: 1,
      description: 'Cabina acústica privada para llamadas y videollamadas. Equipada con escritorio y conexión de alta velocidad.',
      workingHoursStart: '00:00',
      workingHoursEnd: '23:59',
    },
    {
      placeId: savedPlaces[2].id,
      name: 'Cabina Telefónica 2',
      reference: 'Piso 1, Cerca de Cafetería',
      capacity: 1,
      description: 'Cabina telefónica privada con iluminación LED y sistema de ventilación. Perfecta para reuniones virtuales.',
      workingHoursStart: '00:00',
      workingHoursEnd: '23:59',
    },
    {
      placeId: savedPlaces[2].id,
      name: 'Sala de Eventos',
      reference: 'Piso 2, Sala 201',
      capacity: 40,
      description: 'Amplia sala para eventos corporativos, lanzamientos de producto y networking. Incluye escenario y sistema de sonido profesional.',
      workingHoursStart: '08:00',
      workingHoursEnd: '22:00',
    },
    {
      placeId: savedPlaces[2].id,
      name: 'Oficina Privada Grande',
      reference: 'Piso 2, Oficina 205',
      capacity: 8,
      description: 'Oficina privada espaciosa para equipos medianos. Incluye área de trabajo, sala de reuniones pequeña y cocineta.',
      workingHoursStart: '08:00',
      workingHoursEnd: '20:00',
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
    // Today's active reservations
    {
      spaceId: savedSpaces[0].id,
      placeId: savedPlaces[0].id,
      clientEmail: 'maria.gonzalez@empresa.com',
      reservationDate: today,
      startTime: setMinutes(setHours(today, 9), 0),
      endTime: setMinutes(setHours(today, 11), 30),
    },
    {
      spaceId: savedSpaces[1].id,
      placeId: savedPlaces[0].id,
      clientEmail: 'carlos.rodriguez@startup.mx',
      reservationDate: today,
      startTime: setMinutes(setHours(today, 14), 0),
      endTime: setMinutes(setHours(today, 16), 0),
    },
    {
      spaceId: savedSpaces[5].id,
      placeId: savedPlaces[0].id,
      clientEmail: 'ana.martinez@freelance.com',
      reservationDate: today,
      startTime: setMinutes(setHours(today, 10), 0),
      endTime: setMinutes(setHours(today, 12), 0),
    },
    {
      spaceId: savedSpaces[6].id,
      placeId: savedPlaces[1].id,
      clientEmail: 'juan.perez@consultoria.mx',
      reservationDate: today,
      startTime: setMinutes(setHours(today, 8), 30),
      endTime: setMinutes(setHours(today, 12), 0),
    },
    // Tomorrow's reservations
    {
      spaceId: savedSpaces[2].id,
      placeId: savedPlaces[0].id,
      clientEmail: 'laura.sanchez@tech.com',
      reservationDate: addDays(today, 1),
      startTime: setMinutes(setHours(addDays(today, 1), 9), 0),
      endTime: setMinutes(setHours(addDays(today, 1), 13), 0),
    },
    {
      spaceId: savedSpaces[7].id,
      placeId: savedPlaces[1].id,
      clientEmail: 'pedro.lopez@innovacion.mx',
      reservationDate: addDays(today, 1),
      startTime: setMinutes(setHours(addDays(today, 1), 14), 0),
      endTime: setMinutes(setHours(addDays(today, 1), 17), 30),
    },
    {
      spaceId: savedSpaces[11].id,
      placeId: savedPlaces[2].id,
      clientEmail: 'sofia.hernandez@design.com',
      reservationDate: addDays(today, 1),
      startTime: setMinutes(setHours(addDays(today, 1), 10), 0),
      endTime: setMinutes(setHours(addDays(today, 1), 15), 0),
    },
    // This week reservations
    {
      spaceId: savedSpaces[3].id,
      placeId: savedPlaces[0].id,
      clientEmail: 'diego.torres@marketing.mx',
      reservationDate: addDays(today, 2),
      startTime: setMinutes(setHours(addDays(today, 2), 9), 0),
      endTime: setMinutes(setHours(addDays(today, 2), 12), 0),
    },
    {
      spaceId: savedSpaces[8].id,
      placeId: savedPlaces[1].id,
      clientEmail: 'patricia.morales@legal.com',
      reservationDate: addDays(today, 3),
      startTime: setMinutes(setHours(addDays(today, 3), 10), 0),
      endTime: setMinutes(setHours(addDays(today, 3), 13), 0),
    },
    {
      spaceId: savedSpaces[12].id,
      placeId: savedPlaces[2].id,
      clientEmail: 'ricardo.jimenez@ventas.com',
      reservationDate: addDays(today, 4),
      startTime: setMinutes(setHours(addDays(today, 4), 14), 0),
      endTime: setMinutes(setHours(addDays(today, 4), 17), 0),
    },
    // Next week reservations
    {
      spaceId: savedSpaces[4].id,
      placeId: savedPlaces[0].id,
      clientEmail: 'fernanda.ramirez@capacitacion.mx',
      reservationDate: addDays(today, 7),
      startTime: setMinutes(setHours(addDays(today, 7), 8), 0),
      endTime: setMinutes(setHours(addDays(today, 7), 12), 0),
    },
    {
      spaceId: savedSpaces[9].id,
      placeId: savedPlaces[1].id,
      clientEmail: 'andres.castro@eventos.com',
      reservationDate: addDays(today, 7),
      startTime: setMinutes(setHours(addDays(today, 7), 14), 0),
      endTime: setMinutes(setHours(addDays(today, 7), 18), 0),
    },
    {
      spaceId: savedSpaces[15].id,
      placeId: savedPlaces[2].id,
      clientEmail: 'gabriela.ortiz@lanzamiento.mx',
      reservationDate: addDays(today, 7),
      startTime: setMinutes(setHours(addDays(today, 7), 9), 0),
      endTime: setMinutes(setHours(addDays(today, 7), 13), 0),
    },
    // Past completed reservations (for variety)
    {
      spaceId: savedSpaces[10].id,
      placeId: savedPlaces[1].id,
      clientEmail: 'roberto.vargas@reunion.com',
      reservationDate: addDays(today, -2),
      startTime: setMinutes(setHours(addDays(today, -2), 10), 0),
      endTime: setMinutes(setHours(addDays(today, -2), 12), 0),
    },
    {
      spaceId: savedSpaces[13].id,
      placeId: savedPlaces[2].id,
      clientEmail: 'claudia.mendoza@llamada.com',
      reservationDate: addDays(today, -1),
      startTime: setMinutes(setHours(addDays(today, -1), 15), 0),
      endTime: setMinutes(setHours(addDays(today, -1), 16), 30),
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
