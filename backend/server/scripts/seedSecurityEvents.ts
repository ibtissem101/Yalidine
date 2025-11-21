import prisma from '../prisma/client';

async function seedSecurityEvents() {
  console.log('🔒 Seeding security events...');

  try {
    // First, create some parcels if they don't exist
    const existingParcels = await prisma.parcel.findMany({ take: 3 });
    
    let parcel1, parcel2, parcel3;

    if (existingParcels.length < 3) {
      // Create sample parcels
      parcel1 = await prisma.parcel.create({
        data: {
          id: 'YD7B3C1A',
          rfidTag: 'YD7B3C1A',
          recipientName: 'Ahmed Benali',
          recipientAddress: 'Gate 14, Warehouse Complex',
          recipientPhone: '+213555123456',
          status: 'IN_TRANSIT',
          weight: 2.5,
          dimensions: '30x20x15cm',
          currentLocationLat: 36.7528,
          currentLocationLng: 3.042,
          currentLocationName: 'Gate 14',
          destinationLat: 36.7638,
          destinationLng: 3.0588,
        },
      });

      parcel2 = await prisma.parcel.create({
        data: {
          id: 'Y09F8E2D',
          rfidTag: 'Y09F8E2D',
          recipientName: 'Fatima Khelifi',
          recipientAddress: 'Warehouse Sector B',
          recipientPhone: '+213555234567',
          status: 'IN_TRANSIT',
          weight: 5.0,
          dimensions: '40x30x20cm',
          currentLocationLat: 36.7518,
          currentLocationLng: 3.0425,
          currentLocationName: 'Warehouse Sector B',
          destinationLat: 36.7638,
          destinationLng: 3.0588,
        },
      });

      parcel3 = await prisma.parcel.create({
        data: {
          id: 'YE4A5B6C',
          rfidTag: 'YE4A5B6C',
          recipientName: 'Omar Mansouri',
          recipientAddress: 'Loading Bay 3',
          recipientPhone: '+213555345678',
          status: 'IN_TRANSIT',
          weight: 1.8,
          dimensions: '25x15x10cm',
          currentLocationLat: 36.7525,
          currentLocationLng: 3.0415,
          currentLocationName: 'Loading Bay 3',
          destinationLat: 36.7638,
          destinationLng: 3.0588,
        },
      });
    } else {
      [parcel1, parcel2, parcel3] = existingParcels;
    }

    // Create telemetry data with security issues

    // 1. Unauthorized Tag Duplication (CRITICAL)
    await prisma.iotTelemetry.create({
      data: {
        parcelId: parcel1.id,
        timestamp: new Date(),
        temperature: 22.5,
        humidity: 45,
        isSealBroken: false,
        lightLux: 50,
        shockG: 0.5,
      },
    });

    await prisma.anomaly.create({
      data: {
        parcelId: parcel1.id,
        type: 'SECURITY_BREACH',
        severity: 'CRITICAL',
        description: `Tag ID ${parcel1.rfidTag} detected at Gate 14.`,
        timestamp: new Date(),
        resolved: false,
      },
    });

    // 2. Tag Removed from Asset (CRITICAL - seal broken)
    await prisma.iotTelemetry.create({
      data: {
        parcelId: parcel2.id,
        timestamp: new Date(),
        temperature: 23.0,
        humidity: 50,
        isSealBroken: true,
        lightLux: 150,
        shockG: 1.2,
      },
    });

    await prisma.anomaly.create({
      data: {
        parcelId: parcel2.id,
        type: 'SECURITY_BREACH',
        severity: 'CRITICAL',
        description: `Tag ID ${parcel2.rfidTag} for high-value cargo went offline.`,
        timestamp: new Date(),
        resolved: false,
      },
    });

    // 3. Shock Detection (HIGH severity)
    await prisma.iotTelemetry.create({
      data: {
        parcelId: parcel3.id,
        timestamp: new Date(),
        temperature: 21.8,
        humidity: 48,
        isSealBroken: false,
        lightLux: 40,
        shockG: 2.5,
      },
    });

    console.log('✅ Security events seeded successfully!');
    console.log(`   - Created/used ${parcel1.id} (Unauthorized Tag - CRITICAL)`);
    console.log(`   - Created/used ${parcel2.id} (Seal Broken - CRITICAL)`);
    console.log(`   - Created/used ${parcel3.id} (High Shock - MEDIUM)`);
  } catch (error) {
    console.error('❌ Error seeding security events:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

seedSecurityEvents();
