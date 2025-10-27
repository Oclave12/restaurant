const fp = require('fastify-plugin');
const prisma = require('../db');
const { verifyTableToken } = require('../utils/qr');
const { decrementInventoryForOrder } = require('../business/inventory');

/**
 * Minimal order flow:
 * - POST /api/orders  { token: <tableToken>, items: [{menuItemId, qty, notes}], paymentMethod: 'card' }
 * - server creates order + order items + (stub) marks payment succeeded
 * - decrement inventory and emit events to KDS/waiter channels
 */

async function ordersRoutes(fastify, opts) {
  fastify.post('/api/orders', async (request, reply) => {
    const { token, items, customer } = request.body;
    if(!token || !items || !Array.isArray(items) || items.length === 0) {
      return reply.code(400).send({ ok:false, message:'token and items required' });
    }
    const tok = verifyTableToken(token);
    if(!tok) return reply.code(400).send({ ok:false, message:'invalid table token' });

    // compute totals
    // load menu items
    const menuIds = items.map(i => i.menuItemId);
    const menuRecords = await prisma.menuItem.findMany({ where: { id: { in: menuIds } }});
    const priceMap = Object.fromEntries(menuRecords.map(m => [m.id, m.price]));

    let subtotal = 0;
    for(const it of items) {
      const price = priceMap[it.menuItemId] || 0;
      subtotal += price * (it.qty || 1);
    }
    const tax = +(subtotal * 0.05).toFixed(2);
    const total = +(subtotal + tax).toFixed(2);

    // create order & items
    const order = await prisma.order.create({
      data: {
        siteId: tok.siteId,
        tableId: tok.tableId,
        subtotal,
        tax,
        total,
        paymentStatus: 'paid', // for MVP we auto-mark paid (in prod use payment provider)
        status: 'in_progress',
        items: { create: items.map(it => ({ menuItemId: it.menuItemId, qty: it.qty || 1, price: priceMap[it.menuItemId] || 0, notes: it.notes })) }
      },
      include: { items: true }
    });

    // inventory decrement
    try {
      await decrementInventoryForOrder(order.id);
    } catch(e) {
      // log but continue for MVP
      fastify.log.warn("Inventory decrement issue: " + e.message);
    }

    // emit realtime events: to site channel and to specific prepStation channels
    fastify.realtime.emitToSite(tok.siteId, 'order_created', { order });

    // route per prepStation
    for(const oi of order.items) {
      const menu = await prisma.menuItem.findUnique({ where: { id: oi.menuItemId }});
      const station = menu.prepStation || 'kitchen';
      fastify.realtime.emitToChannel(`site:${tok.siteId}:${station}`, 'order_item_created', { orderId: order.id, item: oi, tableId: tok.tableId });
    }

    return { ok:true, orderId: order.id, total };
  });

  // update item status (KDS / Bar worker)
  fastify.patch('/api/order_items/:id', async (request, reply) => {
    const { id } = request.params;
    const { status } = request.body;
    const oi = await prisma.orderItem.update({ where: { id }, data: { status }});
    // fetch order to notify
    const order = await prisma.order.findUnique({ where: { id: oi.orderId }});
    fastify.realtime.emitToSite(order.siteId, 'order_item_updated', { orderId: oi.orderId, item: oi });
    return { ok:true, oi };
  });

  // list queue for station (kitchen/bar)
  fastify.get('/api/sites/:siteId/queue/:station', async (request, reply) => {
    const { siteId, station } = request.params;
    const items = await prisma.orderItem.findMany({
      where: { order: { siteId, status: { not: 'delivered' } } },
      include: { menuItem: true, order: true }
    });
    // filter by station
    const filtered = items.filter(i => i.menuItem.prepStation === station);
    return { ok:true, items: filtered };
  });

}

module.exports = ordersRoutes;
