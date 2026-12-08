<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Bawaan Sanctum: token hidup selamanya. 8 jam cukup untuk satu shift
        // pengurus; token yang bocor tidak berlaku selamanya.
        config(['sanctum.expiration' => 480]);
    }
}
