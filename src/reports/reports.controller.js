import asyncHandler from '../utils/asyncHandler.js';
import { streamProductsCsv, streamProductsXlsx } from './reports.service.js';

export const downloadProductsCsv = asyncHandler(async (req, res) => {
  await streamProductsCsv(res);
});

export const downloadProductsXlsx = asyncHandler(async (req, res) => {
  await streamProductsXlsx(res);
});
