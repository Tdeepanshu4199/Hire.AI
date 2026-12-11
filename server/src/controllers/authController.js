import { asyncHandler } from '../utils/asyncHandler.js';
import {
  registerUser,
  loginUser,
  getCurrentUser,
  changeUserPassword,
} from '../services/authService.js';

export const register = asyncHandler(async (req, res) => {
  const result = await registerUser(req.body);
  res.status(201).json({
    success: true,
    data: result,
  });
});

export const login = asyncHandler(async (req, res) => {
  const result = await loginUser(req.body);
  res.status(200).json({
    success: true,
    data: result,
  });
});

export const me = asyncHandler(async (req, res) => {
  const result = await getCurrentUser(req.user.id);
  res.status(200).json({
    success: true,
    data: result,
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const result = await changeUserPassword(req.user.id, req.body);
  res.status(200).json({
    success: true,
    data: result,
  });
});
