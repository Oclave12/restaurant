const fp = require('fastify-plugin');
const prisma = require('../db');

async function staffRoutes(fastify, opts) {
  fastify.post('/api/staff/signin', async (request, reply) => {
    const { siteId, userId } = request.body;
    if(!siteId || !userId) return reply.code(400).send({ ok:false, message:'siteId and userId required' });
    const shift = await prisma.shift.create({ data: { userId, siteId }});
    // broadcast
    fastify.realtime.emitToSite(siteId, 'staff_signed_in', { shift });
    return { ok:true, shift };
  });

  fastify.get('/api/sites/:siteId/users', async (request, reply) => {
    const { siteId } = request.params;
    const users = await prisma.user.findMany({ where: { siteId }});
    return { ok:true, users };
  });
}

module.exports = fp(staffRoutes);
