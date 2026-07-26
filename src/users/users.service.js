import bcrypt from 'bcryptjs';
import * as usersRepo from './users.repository.js';

const SALT_ROUNDS = 10;

function notFound() {
  const err = new Error('User not found.');
  err.statusCode = 404;
  return err;
}

function duplicateEmail() {
  const err = new Error('A user with this email already exists.');
  err.statusCode = 409;
  return err;
}

export async function getAllUsers() {
  return usersRepo.findAll();
}

export async function getUserById(id) {
  const user = await usersRepo.findById(id);
  if (!user) throw notFound();
  return user;
}

export async function createUser(data) {
  const existing = await usersRepo.findByEmail(data.email);
  if (existing) throw duplicateEmail();

  const hashed = await bcrypt.hash(data.password, SALT_ROUNDS);
  return usersRepo.create({ name: data.name, email: data.email, password: hashed });
}

export async function updateUser(id, data) {
  const user = await usersRepo.findById(id);
  if (!user) throw notFound();

  if (data.email && data.email !== user.email) {
    const existing = await usersRepo.findByEmail(data.email);
    if (existing) throw duplicateEmail();
  }

  const updateData = { name: data.name, email: data.email };
  if (data.password) {
    updateData.password = await bcrypt.hash(data.password, SALT_ROUNDS);
  }

  return usersRepo.update(id, updateData);
}

export async function deleteUser(id) {
  const user = await usersRepo.findById(id);
  if (!user) throw notFound();
  return usersRepo.remove(id);
}
