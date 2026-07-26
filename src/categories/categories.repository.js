import prisma from '../config/db.js';

const CATEGORY_SELECT = { id: true, name: true, createdAt: true, updatedAt: true };

export function findAll(search) {
  return prisma.category.findMany({
    where: search ? { name: { contains: search, mode: 'insensitive' } } : undefined,
    select: { ...CATEGORY_SELECT, _count: { select: { products: true } } },
    orderBy: { name: 'asc' },
  });
}

export function findById(id) {
  return prisma.category.findUnique({
    where: { id },
    select: { ...CATEGORY_SELECT, _count: { select: { products: true } } },
  });
}

export function findByName(name) {
  return prisma.category.findUnique({ where: { name }, select: { id: true } });
}

export function create(data) {
  return prisma.category.create({ data, select: CATEGORY_SELECT });
}

export function update(id, data) {
  return prisma.category.update({ where: { id }, data, select: CATEGORY_SELECT });
}

export function remove(id) {
  return prisma.category.delete({ where: { id }, select: CATEGORY_SELECT });
}
