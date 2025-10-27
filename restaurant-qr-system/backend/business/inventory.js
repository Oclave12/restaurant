const prisma = require("../db");

async function decrementInventoryForOrder(orderId) {
  // fetch order with items & menu ingredients
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: {
        include: {
          menuItem: {
            include: {
              ingredients: { include: { inventoryItem: true } }
            }
          }
        }
      }
    }
  });

  if(!order) throw new Error("Order not found");

  const tx = await prisma.$transaction(async (prismaTx) => {
    for (const item of order.items) {
      const qty = item.qty;
      for (const ing of item.menuItem.ingredients) {
        const invId = ing.inventoryItemId;
        const qtyReq = Number(ing.qtyRequired) * qty;
        // optimistic update
        const inv = await prismaTx.inventoryItem.findUnique({ where: { id: invId }});
        if(!inv) throw new Error("Inventory item not found");
        if(inv.qtyOnHand - qtyReq < 0) {
          // You can throw to block or allow negative and flag - here we allow negative but note
          // throw new Error("Not enough inventory for " + inv.name);
        }
        await prismaTx.inventoryItem.update({
          where: { id: invId },
          data: { qtyOnHand: inv.qtyOnHand - qtyReq }
        });
      }
    }
  });

  return tx;
}

module.exports = { decrementInventoryForOrder };
