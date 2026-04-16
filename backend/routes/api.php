<?php

use App\Http\Controllers\Api\AdminManagementController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\SuperadminDashboardController;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->group(function (): void {
    Route::post('/login', [AuthController::class, 'login']);

    Route::middleware(['auth:sanctum', 'superadmin'])->group(function (): void {
        Route::get('/me', [AuthController::class, 'me']);
        Route::put('/me', [AuthController::class, 'updateProfile']);
        Route::put('/password', [AuthController::class, 'updatePassword']);
        Route::post('/logout', [AuthController::class, 'logout']);
    });
});

Route::middleware(['auth:sanctum', 'superadmin'])->group(function (): void {
    Route::get('/dashboard/stats', [SuperadminDashboardController::class, 'index']);

    Route::prefix('admins')->group(function (): void {
        Route::post('/marketing', [AdminManagementController::class, 'createMarketingAdmin']);
        Route::post('/internal', [AdminManagementController::class, 'createInternalAdmin']);
    });
});
