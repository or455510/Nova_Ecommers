<?php
namespace App\Providers;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\Route;
class ModuleServiceProvider extends ServiceProvider{
 public function boot(): void{
   foreach (glob(base_path('Modules/*/routes/web.php')) as $routeFile){ Route::middleware('web')->group($routeFile); }
   foreach (glob(base_path('Modules/*/resources/views')) as $viewPath){ $module=basename(dirname(dirname($viewPath))); $this->loadViewsFrom($viewPath, strtolower($module)); }
   foreach (glob(base_path('Modules/*/database/migrations')) as $migrationPath){ $this->loadMigrationsFrom($migrationPath); }
 }
}
