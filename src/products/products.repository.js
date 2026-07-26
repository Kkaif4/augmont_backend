import prisma from '../config/db.js';

const PRODUCT_SELECT = {
  id: true,
  name: true,
  price: true,
  imageUrl: true,
  categoryId: true,
  createdAt: true,
  updatedAt: true,
  category: { select: { id: true, name: true } },
};

export async function findAll({ skip, take, search, categoryId, sortField, sortOrder }) {
  const where = {
    AND: [
      search
        ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { category: { name: { contains: search, mode: 'insensitive' } } },
          ],
        }
        : undefined,
      categoryId ? { categoryId } : undefined,
    ].filter(Boolean),
  };

  const orderBy = sortField === 'price' ? { price: sortOrder } : { createdAt: 'desc' };

  const [products, total] = await Promise.all([
    prisma.product.findMany({ where, skip, take, select: PRODUCT_SELECT, orderBy }),
    prisma.product.count({ where }),
  ]);

  return { products, total };
}

export function findById(id) {
  return prisma.product.findUnique({ where: { id }, select: PRODUCT_SELECT });
}

export function create(data) {
  return prisma.product.create({ data, select: PRODUCT_SELECT });
}

export function update(id, data) {
  return prisma.product.update({ where: { id }, data, select: PRODUCT_SELECT });
}

export function remove(id) {
  return prisma.product.delete({ where: { id }, select: PRODUCT_SELECT });
}
