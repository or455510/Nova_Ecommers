<?php
use Illuminate\Support\Facades\Route;use Modules\Wishlist\app\Http\Controllers\WishlistController;Route::get('/wishlist',[WishlistController::class,'index'])->name('wishlist.index');Route::post('/wishlist/add',[WishlistController::class,'add'])->name('wishlist.add');
