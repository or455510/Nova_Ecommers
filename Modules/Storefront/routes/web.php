<?php
use Illuminate\Support\Facades\Route;use Modules\Storefront\app\Http\Controllers\StorefrontController;
Route::get('/',[StorefrontController::class,'home'])->name('home');
Route::get('/products',[StorefrontController::class,'products'])->name('products.index');
Route::get('/best-sellers',[StorefrontController::class,'best'])->name('best');
Route::get('/products/{slug}',[StorefrontController::class,'show'])->name('products.show');
Route::get('/offers',[StorefrontController::class,'page'])->defaults('type','offers')->name('offers');
Route::get('/about',[StorefrontController::class,'page'])->defaults('type','about')->name('page.about');
Route::get('/faq',[StorefrontController::class,'page'])->defaults('type','faq')->name('page.faq');
Route::get('/size-guide',[StorefrontController::class,'page'])->defaults('type','size')->name('page.size');
Route::get('/privacy',[StorefrontController::class,'page'])->defaults('type','privacy')->name('page.privacy');
Route::get('/terms',[StorefrontController::class,'page'])->defaults('type','terms')->name('page.terms');
Route::get('/return-policy',[StorefrontController::class,'page'])->defaults('type','return')->name('page.return');
Route::get('/contact',[StorefrontController::class,'page'])->defaults('type','contact')->name('page.contact');
Route::post('/newsletter',[StorefrontController::class,'newsletter'])->name('newsletter.store');
