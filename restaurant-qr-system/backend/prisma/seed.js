const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const site = await prisma.site.create({
    data: { name: "Perazim Test Site", timezone: "Africa/Kigali" }
  });

  const t1 = await prisma.table.create({ data: { label: "T1", siteId: site.id }});
  const t2 = await prisma.table.create({ data: { label: "T2", siteId: site.id }});

  const invRice = await prisma.inventoryItem.create({
    data: { siteId: site.id, name: "Rice (kg)", qtyOnHand: 20, unit: "kg", reorder: 5 }
  });

  const invChicken = await prisma.inventoryItem.create({
    data: { siteId: site.id, name: "Chicken (kg)", qtyOnHand: 10, unit: "kg", reorder:2 }
  });

  const menu1 = await prisma.menuItem.create({
    data: {
      siteId: site.id,
      name: "Chicken Rice",
      description: "Delicious chicken with rice",
      price: 8.0,
      prepStation: "kitchen"
    }
  });

  await prisma.menuIngredient.create({
    data: {
      menuItemId: menu1.id,
      inventoryItemId: invRice.id,
      qtyRequired: 0.5
    }
  });

  await prisma.menuIngredient.create({
    data: {
      menuItemId: menu1.id,
      inventoryItemId: invChicken.id,
      qtyRequired: 0.3
    }
  });

  const menu2 = await prisma.menuItem.create({
    data: {
      siteId: site.id,
      name: "Mango Juice",
      description: "Fresh mango juice",
      price: 3.0,
      prepStation: "bar"
    }
  });

  console.log("Seeding complete. Site id:", site.id);
}
main().catch(e => {
  console.error(e);
  process.exit(1);
}).finally(async () => {
  await prisma.$disconnect();
});
