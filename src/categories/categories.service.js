import * as categoriesRepo from './categories.repository.js';

function notFound() {
  const err = new Error('Category not found.');
  err.statusCode = 404;
  return err;
}

function duplicateName() {
  const err = new Error('A category with this name already exists.');
  err.statusCode = 409;
  return err;
}

export async function getAllCategories(search) {
  return categoriesRepo.findAll(search);
}

export async function getCategoryById(id) {
  const category = await categoriesRepo.findById(id);
  if (!category) throw notFound();
  return category;
}

export async function createCategory(data) {
  const existing = await categoriesRepo.findByName(data.name);
  if (existing) throw duplicateName();
  return categoriesRepo.create({ name: data.name });
}

export async function updateCategory(id, data) {
  const category = await categoriesRepo.findById(id);
  if (!category) throw notFound();

  if (data.name && data.name !== category.name) {
    const existing = await categoriesRepo.findByName(data.name);
    if (existing) throw duplicateName();
  }

  return categoriesRepo.update(id, { name: data.name });
}

export async function deleteCategory(id) {
  const category = await categoriesRepo.findById(id);
  if (!category) throw notFound();

  if (category._count.products > 0) {
    const err = new Error(`Cannot delete category: ${category._count.products} product(s) are assigned to it.`);
    err.statusCode = 409;
    throw err;
  }

  return categoriesRepo.remove(id);
}
