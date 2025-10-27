const fp = require('fastify-plugin');
const prisma = require('../db');

async function menuRoutes(fastify, opts) {
  fastify.get('/api/sites/:siteId/menu', async (request, reply) => {
    const { siteId } = request.params;
    const items = await prisma.menuItem.findMany({
      where: { siteId, isActive: true },
      include: { ingredients: true }
    });
    return { ok: true, items };
  });
}

module.exports = fp(menuRoutes);
