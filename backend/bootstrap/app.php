<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        // Di balik proxy (Railway, Vercel, Nginx TLS) Laravel harus percaya
        // header X-Forwarded-* agar asset() menghasilkan https:// dan bukan
        // http:// — tanpa ini semua foto diblokir browser sebagai mixed content.
        $middleware->trustProxies(at: '*');

        $middleware->alias([
            'verified' => \Illuminate\Auth\Middleware\EnsureEmailIsVerified::class,
            'admin' => \App\Http\Middleware\EnsureUserIsAdmin::class,
        ]);

        // API murni: tamu tidak pernah diarahkan ke halaman login web
        $middleware->redirectGuestsTo(fn () => null);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        // Semua request /api/* dijawab JSON — tanpa ini tamu dapat 500
        // "Route [login] not defined", bukan 401.
        $exceptions->shouldRenderJsonWhen(
            fn ($request) => $request->is('api/*') || $request->expectsJson()
        );
    })->create();
