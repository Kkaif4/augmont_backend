import prisma from '../config/db.js';

const USER_SELECT = { id: true, name: true, email: true, createdAt: true, updatedAt: true };

export function findAll() {
  return prisma.user.findMany({ select: USER_SELECT, orderBy: { createdAt: 'desc' } });
}

export function findById(id) {
  return prisma.user.findUnique({ where: { id }, select: USER_SELECT });
}

export function findByEmail(email) {
  return prisma.user.findUnique({ where: { email }, select: { id: true, email: true } });
}

export function create(data) {
  return prisma.user.create({ data, select: USER_SELECT });
}

export function update(id, data) {
  return prisma.user.update({ where: { id }, data, select: USER_SELECT });
}

export function remove(id) {
  return prisma.user.delete({ where: { id }, select: USER_SELECT });
}
