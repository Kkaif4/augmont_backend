import { format } from 'fast-csv';
import ExcelJS from 'exceljs';
import prisma from '../config/db.js';

const BATCH_SIZE = 500;

/**
 * Streams all products as CSV to the HTTP response.
 */
export async function streamProductsCsv(res) {
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="products.csv"');

  const csvStream = format({ headers: true });
  csvStream.pipe(res);

  let cursor = null;

  while (true) {
    const products = await prisma.product.findMany({
      take: BATCH_SIZE,
      ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
      orderBy: { createdAt: 'asc' },
      select: {
        id: true,
        name: true,
        price: true,
        imageUrl: true,
        category: { select: { name: true } },
        createdAt: true,
      },
    });

    if (products.length === 0) break;

    for (const p of products) {
      csvStream.write({
        name: p.name,
        price: p.price.toString(),
        category: p.category.name,
        imageUrl: p.imageUrl || '',
        createdAt: p.createdAt.toISOString(),
      });
    }

    cursor = products[products.length - 1].id;
    if (products.length < BATCH_SIZE) break;
  }

  csvStream.end();
}

/**
 * Streams all products as XLSX to the HTTP response.
 */
export async function streamProductsXlsx(res) {
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename="products.xlsx"');

  const workbook = new ExcelJS.stream.xlsx.WorkbookWriter({ stream: res });
  const sheet = workbook.addWorksheet('Products');

  sheet.columns = [
    { header: 'Name', key: 'name', width: 30 },
    { header: 'Price', key: 'price', width: 12 },
    { header: 'Category', key: 'category', width: 20 },
    { header: 'Image URL', key: 'imageUrl', width: 40 },
    { header: 'Created At', key: 'createdAt', width: 24 },
  ];

  let cursor = null;

  while (true) {
    const products = await prisma.product.findMany({
      take: BATCH_SIZE,
      ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
      orderBy: { createdAt: 'asc' },
      select: {
        id: true,
        name: true,
        price: true,
        imageUrl: true,
        category: { select: { name: true } },
        createdAt: true,
      },
    });

    if (products.length === 0) break;

    for (const p of products) {
      sheet.addRow({
        name: p.name,
        price: parseFloat(p.price),
        category: p.category.name,
        imageUrl: p.imageUrl || '',
        createdAt: p.createdAt.toISOString(),
      }).commit();
    }

    cursor = products[products.length - 1].id;
    if (products.length < BATCH_SIZE) break;
  }

  await workbook.commit();
}
