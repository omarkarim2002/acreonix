import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

// Helper to convert simple numbers to Decimal-compatible (Prisma will coerce)
const d = (n) => n;

async function wipe() {
  // Non-destructive for users; truncate domain data
  await prisma.transaction.deleteMany();
  await prisma.lease.deleteMany();
  await prisma.tenant.deleteMany();
  await prisma.property.deleteMany();
  await prisma.building.deleteMany();
  await prisma.propertyManager.deleteMany();
  await prisma.managementCompany.deleteMany();
  await prisma.propertyOwner.deleteMany();
  await prisma.financeAccount.deleteMany();
  await prisma.vendor.deleteMany();
  await prisma.maintenanceRequest.deleteMany();
  await prisma.saleProperty.deleteMany();
  await prisma.salesManager.deleteMany();
  await prisma.salePropertyOwner.deleteMany();
}

async function main() {
  console.log('🌱 Seeding database...');

  // Ensure base user exists
  const baseUserEmail = 'seed.user@example.com';
  const password_hash = await bcrypt.hash('password123', 10);
  const user = await prisma.user.upsert({
    where: { email: baseUserEmail },
    update: { password_hash },
    create: {
      email: baseUserEmail,
      full_name: 'Seed User',
      role: 'user',
      password_hash
    }
  });

  // Wipe existing domain data to avoid FK conflicts
  await wipe();

  // Owners
  const ownerA = await prisma.propertyOwner.create({
    data: {
      name: 'Alice Owner',
      email: 'alice.owner@example.com',
      phone: '+10000000001',
      address: '1 Ownership Way',
      tax_id: 'TAX-A1',
      created_by_user: user.email,
      created_by: user.email
    }
  });
  const ownerB = await prisma.propertyOwner.create({
    data: {
      name: 'Bob Owner',
      email: 'bob.owner@example.com',
      phone: '+10000000002',
      address: '2 Equity Lane',
      tax_id: 'TAX-B2',
      created_by_user: user.email,
      created_by: user.email
    }
  });

  // Management company & managers
  const mgmtCo = await prisma.managementCompany.create({
    data: {
      company_name: 'Prime Property Management',
      contact_email: 'contact@prime-mgmt.example.com',
      contact_phone: '+19999999999',
      address: '99 Managed Pl',
      license_number: 'LIC-PM-001',
      created_by_user: user.email,
      created_by: user.email
    }
  });

  const managerA = await prisma.propertyManager.create({
    data: {
      name: 'Mia Manager',
      email: 'mia.manager@example.com',
      phone: '+12223334444',
      company_id: mgmtCo.id,
      license_number: 'MAN-123',
      created_by_user: user.email,
      created_by: user.email
    }
  });

  // Building
  const buildingA = await prisma.building.create({
    data: {
      name: 'Sunrise Tower',
      address: '500 Skyline Ave',
      city: 'Dubai',
      country: 'UAE',
      image_url: 'https://example.com/building/sunrise.jpg',
      created_by_user: user.email,
      created_by: user.email
    }
  });

  // Properties (link owners, manager, building)
  const property1 = await prisma.property.create({
    data: {
      name: 'Apt 101',
      address: '500 Skyline Ave Apt 101',
      city: 'Dubai',
      country: 'UAE',
      owner_id: ownerA.id,
      manager_id: managerA.id,
      building_id: buildingA.id,
      management_type: 'management_company',
      monthly_rent: d(1500.00),
      currency: 'USD',
      property_type: 'apartment',
      status: 'vacant',
      bedrooms: d(2),
      bathrooms: d(2),
      square_footage: d(950),
      created_by_user: user.email,
      created_by: user.email
    }
  });

  const property2 = await prisma.property.create({
    data: {
      name: 'Apt 102',
      address: '500 Skyline Ave Apt 102',
      city: 'Dubai',
      country: 'UAE',
      owner_id: ownerB.id,
      manager_id: managerA.id,
      building_id: buildingA.id,
      management_type: 'management_company',
      monthly_rent: d(1800.00),
      currency: 'USD',
      property_type: 'apartment',
      status: 'vacant',
      bedrooms: d(3),
      bathrooms: d(2),
      square_footage: d(1150),
      created_by_user: user.email,
      created_by: user.email
    }
  });

  // Tenants
  const tenant1 = await prisma.tenant.create({
    data: {
      name: 'Tom Tenant',
      email: 'tom.tenant@example.com',
      phone: '+14445556666',
      property_id: property1.id,
      status: 'active',
      lease_start: new Date(),
      lease_end: new Date(Date.now() + 1000 * 60 * 60 * 24 * 365),
      security_deposit: d(1500.00),
      created_by_user: user.email,
      created_by: user.email
    }
  });

  const tenant2 = await prisma.tenant.create({
    data: {
      name: 'Tina Tenant',
      email: 'tina.tenant@example.com',
      phone: '+17778889999',
      property_id: property2.id,
      status: 'active',
      lease_start: new Date(),
      lease_end: new Date(Date.now() + 1000 * 60 * 60 * 24 * 180),
      security_deposit: d(1800.00),
      created_by_user: user.email,
      created_by: user.email
    }
  });

  // Leases (link property & tenant)
  const lease1 = await prisma.lease.create({
    data: {
      property_id: property1.id,
      tenant_id: tenant1.id,
      lease_start_date: new Date(),
      lease_end_date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 365),
      rent_amount: d(1500.00),
      currency: 'USD',
      status: 'active',
      created_by_user: user.email,
      created_by: user.email
    }
  });

  const lease2 = await prisma.lease.create({
    data: {
      property_id: property2.id,
      tenant_id: tenant2.id,
      lease_start_date: new Date(),
      lease_end_date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 180),
      rent_amount: d(1800.00),
      currency: 'USD',
      status: 'active',
      created_by_user: user.email,
      created_by: user.email
    }
  });

  // Finance Accounts
  const revenueAccount = await prisma.financeAccount.create({
    data: {
      account_number: 'REV-100',
      account_name: 'Rental Income',
      account_type: 'revenue',
      currency: 'USD',
      opening_balance: d(0),
      created_by_user: user.email,
      created_by: user.email
    }
  });

  const expenseAccount = await prisma.financeAccount.create({
    data: {
      account_number: 'EXP-200',
      account_name: 'Maintenance Expense',
      account_type: 'expense',
      currency: 'USD',
      opening_balance: d(0),
      created_by_user: user.email,
      created_by: user.email
    }
  });

  // Transactions (link property, tenant, lease, accounts)
  await prisma.transaction.create({
    data: {
      property_id: property1.id,
      tenant_id: tenant1.id,
      source_lease_id: lease1.id,
      type: 'income',
      category: 'rent',
      amount: d(1500.00),
      date: new Date(),
      currency: 'USD',
      finance_account_id: revenueAccount.id,
      status: 'completed',
      created_by_user: user.email,
      created_by: user.email
    }
  });

  await prisma.transaction.create({
    data: {
      property_id: property1.id,
      type: 'expense',
      category: 'maintenance',
      amount: d(200.00),
      date: new Date(),
      currency: 'USD',
      finance_account_id: expenseAccount.id,
      status: 'completed',
      created_by_user: user.email,
      created_by: user.email
    }
  });

  // Vendors
  const vendor1 = await prisma.vendor.create({
    data: {
      name: 'FixIt Plumbing',
      service_type: 'plumbing',
      email: 'contact@fixitplumbing.example.com',
      phone: '+18881231234',
      hourly_rate: d(75.00),
      currency: 'USD',
      created_by_user: user.email,
      created_by: user.email
    }
  });

  // Maintenance Request
  await prisma.maintenanceRequest.create({
    data: {
      property_id: property1.id,
      tenant_id: tenant1.id,
      vendor_id: vendor1.id,
      title: 'Leaky Faucet',
      description: 'Kitchen faucet leaking continuously',
      priority: 'high',
      status: 'open',
      estimated_cost: d(120.00),
      currency: 'USD',
      created_by_user: user.email,
      created_by: user.email
    }
  });

  // Sale Property & Owner
  const saleOwner = await prisma.salePropertyOwner.create({
    data: {
      name: 'Sally Seller',
      email: 'sally.seller@example.com',
      phone: '+19998887777',
      created_by_user: user.email
    }
  });

  const saleProp = await prisma.saleProperty.create({
    data: {
      name: 'Luxury Penthouse',
      address: '800 Elite Blvd',
      city: 'Dubai',
      country: 'UAE',
      listing_price: d(1250000.00),
      currency: 'USD',
      property_type: 'penthouse',
      bedrooms: d(4),
      bathrooms: d(4),
      square_footage: d(4200),
      status: 'available',
      owner_id: saleOwner.id,
      created_by_user: user.email,
      created_by: user.email
    }
  });

  console.log('✅ Seed complete');
  console.table({
    users: 1,
    owners: 2,
    managers: 1,
    buildings: 1,
    properties: 2,
    tenants: 2,
    leases: 2,
    transactions: 2,
    financeAccounts: 2,
    vendors: 1,
    maintenanceRequests: 1,
    saleProperties: 1
  });
}

main()
  .catch((e) => {
    console.error('❌ Seed error', e);
    // Throw to ensure non-zero exit in Node ESM without relying on process global
    throw e;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
