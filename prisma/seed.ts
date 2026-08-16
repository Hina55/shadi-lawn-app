import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { format } from "date-fns";

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash("Admin@12345", 10);
  await prisma.user.upsert({
    where: { email: "admin@shadihall.pk" },
    update: {},
    create: {
      name: "Platform Super Admin",
      email: "admin@shadihall.pk",
      phone: "03000000000",
      passwordHash: adminPassword,
      role: "SUPER_ADMIN",
    },
  });

  const ownerPassword = await bcrypt.hash("Owner@12345", 10);
  const owner = await prisma.user.upsert({
    where: { email: "owner@shadihall.pk" },
    update: {},
    create: {
      name: "Ahmed Raza",
      email: "owner@shadihall.pk",
      phone: "03211234567",
      passwordHash: ownerPassword,
      role: "HALL_OWNER",
      hallOwnerProfile: {
        create: {
          businessName: "Raza Marquee & Banquet",
          city: "Karachi",
          address: "Shahrah-e-Faisal, Karachi",
          contactPhone: "03211234567",
          invoicePrefix: "RMB",
        },
      },
    },
  });

  const hall = await prisma.hall.upsert({
    where: { id: "seed-hall-1" },
    update: {},
    create: {
      id: "seed-hall-1",
      ownerId: owner.id,
      name: "Grand Ballroom",
      city: "Karachi",
      address: "Shahrah-e-Faisal, Karachi",
      capacity: 500,
      tableCount: 50,
      chairCount: 500,
      flatRate: 250000,
      description: "Our flagship air-conditioned hall with in-house catering.",
    },
  });

  const customer = await prisma.customer.upsert({
    where: { id: "seed-customer-1" },
    update: {},
    create: {
      id: "seed-customer-1",
      ownerId: owner.id,
      name: "Bilal Khan",
      phone: "03451234567",
      email: "bilal.khan@example.com",
      address: "DHA Phase 5, Karachi",
    },
  });

  const eventDate = new Date();
  eventDate.setDate(eventDate.getDate() + 14);
  const dateStr = format(eventDate, "yyyy-MM-dd");
  const eventDateOnly = new Date(`${dateStr}T00:00:00`);
  const startTime = new Date(`${dateStr}T18:00:00`);
  const endTime = new Date(`${dateStr}T23:00:00`);

  const bookingData = {
    ownerId: owner.id,
    hallId: hall.id,
    customerId: customer.id,
    eventType: "WEDDING" as const,
    eventDate: eventDateOnly,
    startTime,
    endTime,
    guestCount: 350,
    tableCount: 35,
    baseAmount: 250000,
    status: "CONFIRMED" as const,
    notes: "Seed booking for demo purposes.",
  };

  await prisma.booking.upsert({
    where: { id: "seed-booking-1" },
    update: bookingData,
    create: {
      id: "seed-booking-1",
      ...bookingData,
    },
  });

  await prisma.extraCharge.upsert({
    where: { id: "seed-extra-charge-1" },
    update: {},
    create: {
      id: "seed-extra-charge-1",
      bookingId: "seed-booking-1",
      category: "DECOR",
      label: "Stage & Walkway Decor",
      quantity: 1,
      unitPrice: 40000,
      amount: 40000,
    },
  });

  await prisma.payment.upsert({
    where: { id: "seed-payment-1" },
    update: {},
    create: {
      id: "seed-payment-1",
      bookingId: "seed-booking-1",
      amount: 100000,
      method: "CASH",
      type: "ADVANCE",
      paidAt: new Date(),
      recordedById: owner.id,
      notes: "Advance received at time of booking.",
    },
  });

  console.log("Seed complete.");
  console.log("Super Admin login: admin@shadihall.pk / Admin@12345");
  console.log("Hall Owner login: owner@shadihall.pk / Owner@12345");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
