import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import * as categoriesService from '../categories/categories.service.js';

export const getAllCategories = asyncHandler(async (req, res) => {
  const categories = await categoriesService.getAllCategories(req.query.search);
  sendSuccess(res, categories, 'Categories fetched successfully');
});

export const getCategoryById = asyncHandler(async (req, res) => {
  const category = await categoriesService.getCategoryById(req.params.id);
  sendSuccess(res, category, 'Category fetched successfully');
});

export const createCategory = asyncHandler(async (req, res) => {
  const category = await categoriesService.createCategory(req.body);
  sendSuccess(res, category, 'Category created successfully', null, 201);
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await categoriesService.updateCategory(req.params.id, req.body);
  sendSuccess(res, category, 'Category updated successfully');
});

export const deleteCategory = asyncHandler(async (req, res) => {
  await categoriesService.deleteCategory(req.params.id);
  sendSuccess(res, null, 'Category deleted successfully');
});
