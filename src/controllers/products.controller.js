import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import * as productsService from '../products/products.service.js';

export const getAllProducts = asyncHandler(async (req, res) => {
  const { products, meta } = await productsService.getAllProducts(req.query);
  sendSuccess(res, products, 'Products fetched successfully', meta);
});

export const getProductById = asyncHandler(async (req, res) => {
  const product = await productsService.getProductById(req.params.id);
  sendSuccess(res, product, 'Product fetched successfully');
});

export const createProduct = asyncHandler(async (req, res) => {
  const imageUrl = req.file ? `uploads/products/${req.file.filename}` : null;
  const product = await productsService.createProduct(req.body, imageUrl);
  sendSuccess(res, product, 'Product created successfully', null, 201);
});

export const updateProduct = asyncHandler(async (req, res) => {
  const imageUrl = req.file ? `uploads/products/${req.file.filename}` : undefined;
  const product = await productsService.updateProduct(req.params.id, req.body, imageUrl);
  sendSuccess(res, product, 'Product updated successfully');
});

export const uploadProductImage = asyncHandler(async (req, res) => {
  const imageUrl = req.file ? `uploads/products/${req.file.filename}` : null;
  const product = await productsService.uploadProductImageOnly(req.params.id, imageUrl);
  sendSuccess(res, product, 'Product image uploaded successfully');
});

export const deleteProduct = asyncHandler(async (req, res) => {
  await productsService.deleteProduct(req.params.id);
  sendSuccess(res, null, 'Product deleted successfully');
});
