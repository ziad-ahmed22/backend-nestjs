import { ApiResponse, PaginatedResponse } from '../interfaces/index.js';

export function successResponse<T>(
  data: T,
  message = 'Success',
): ApiResponse<T> {
  return { success: true, message, data };
}

export function errorResponse(message = 'Error'): ApiResponse {
  return { success: false, message };
}

export function paginatedResponse<T>(
  data: T[],
  total: number,
  page: number,
  limit: number,
): ApiResponse<PaginatedResponse<T>> {
  return {
    success: true,
    message: 'Success',
    data: {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
}
