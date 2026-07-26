import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import * as usersService from '../users/users.service.js';

export const getAllUsers = asyncHandler(async (req, res) => {
  const users = await usersService.getAllUsers();
  sendSuccess(res, users, 'Users fetched successfully');
});

export const getUserById = asyncHandler(async (req, res) => {
  const user = await usersService.getUserById(req.params.id);
  sendSuccess(res, user, 'User fetched successfully');
});

export const createUser = asyncHandler(async (req, res) => {
  const user = await usersService.createUser(req.body);
  sendSuccess(res, user, 'User created successfully', null, 201);
});

export const updateUser = asyncHandler(async (req, res) => {
  const user = await usersService.updateUser(req.params.id, req.body);
  sendSuccess(res, user, 'User updated successfully');
});

export const deleteUser = asyncHandler(async (req, res) => {
  await usersService.deleteUser(req.params.id);
  sendSuccess(res, null, 'User deleted successfully');
});
