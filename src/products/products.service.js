import fs from 'fs/promises';
import path from 'path';
import * as productsRepo from './products.repository.js';
import prisma from '../config/db.js';
import { parsePaginationParams, buildPaginationMeta } from '../utils/pagination.js';

function notFound() {
  const err = new Error('Product not found.');
  err.statusCode = 404;
  return err;
}

async function deleteOldImageFile(imageUrl) {
  if (!imageUrl || imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
    return;
  }
  try {
    const fullPath = path.resolve(imageUrl);
    await fs.unlink(fullPath);
  } catch {
    // Silently ignore if file doesn't exist on disk
  }
}

async function assertCategoryExists(categoryId) {
  const category = await prisma.category.findUnique({ where: { id: categoryId }, select: { id: true } });
  if (!category) {
    const err = new Error('Category not found.');
    err.statusCode = 404;
    throw err;
  }
}

export async function getAllProducts(query) {
  const { page, limit, skip, take } = parsePaginationParams(query);
  const sortField = query.sort || null;
  const sortOrder = query.order === 'desc' ? 'desc' : 'asc';
  const categoryId = query.category || null;

  const { products, total } = await productsRepo.findAll({
    skip,
    take,
    search: query.search || null,
    categoryId,
    sortField,
    sortOrder,
  });

  return { products, meta: buildPaginationMeta(total, page, limit) };
}

export async function getProductById(id) {
  const product = await productsRepo.findById(id);
  if (!product) throw notFound();
  return product;
}

export async function createProduct(data, imageUrl) {
  await assertCategoryExists(data.categoryId);

  if (parseFloat(data.price) <= 0) {
    const err = new Error('Price must be greater than 0.');
    err.statusCode = 422;
    throw err;
  }

  return productsRepo.create({
    name: data.name,
    price: parseFloat(data.price),
    categoryId: data.categoryId,
    imageUrl: imageUrl || null,
  });
}

export async function updateProduct(id, data, imageUrl) {
  const product = await productsRepo.findById(id);
  if (!product) throw notFound();

  if (data.categoryId) await assertCategoryExists(data.categoryId);

  if (data.price !== undefined && parseFloat(data.price) <= 0) {
    const err = new Error('Price must be greater than 0.');
    err.statusCode = 422;
    throw err;
  }

  const updateData = {};
  if (data.name) updateData.name = data.name;
  if (data.price !== undefined) updateData.price = parseFloat(data.price);
  if (data.categoryId) updateData.categoryId = data.categoryId;

  if (imageUrl !== undefined) {
    updateData.imageUrl = imageUrl;
    if (product.imageUrl && product.imageUrl !== imageUrl) {
      await deleteOldImageFile(product.imageUrl);
    }
  }

  return productsRepo.update(id, updateData);
}

export async function uploadProductImageOnly(id, imageUrl) {
  const product = await productsRepo.findById(id);
  if (!product) throw notFound();
  if (!imageUrl) {
    const err = new Error('No image file provided.');
    err.statusCode = 400;
    throw err;
  }

  if (product.imageUrl && product.imageUrl !== imageUrl) {
    await deleteOldImageFile(product.imageUrl);
  }

  return productsRepo.update(id, { imageUrl });
}

export async function deleteProduct(id) {
  const product = await productsRepo.findById(id);
  if (!product) throw notFound();

  if (product.imageUrl) {
    await deleteOldImageFile(product.imageUrl);
  }

  return productsRepo.remove(id);
}
