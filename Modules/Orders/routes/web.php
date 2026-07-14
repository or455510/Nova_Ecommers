<?php
use Illuminate\Support\Facades\Route;use Modules\Orders\app\Http\Controllers\OrderController;Route::get('/orders',[OrderController::class,'index'])->name('orders.index');Route::get('/checkout',[OrderController::class,'checkout'])->name('checkout');Route::post('/checkout',[OrderController::class,'store'])->name('checkout.store');
