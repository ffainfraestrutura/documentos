<?php

namespace App\Providers;
use App\Models\AssinaturaDocumentos\Documento;
use App\Models\AssinaturaDocumentos\Grupo;
use App\Models\AssinaturaDocumentos\Assinatura;
use App\Models\AssinaturaDocumentos\UsuarioDocumento;
use App\Models\AssinaturaDocumentos\UsuarioGrupo;
use App\Observers\LogObserver;
use Illuminate\Support\ServiceProvider;
use App\Policies\GrupoPolicy;
use App\Policies\DocumentoPolicy;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }
    protected $policies = [
        Grupo::class => GrupoPolicy::class,
        Documento::class => DocumentoPolicy::class,
    ];
    /**
     * Bootstrap any application services.
     */
    public function boot()
    {
        Documento::observe(LogObserver::class);
        Grupo::observe(LogObserver::class);
        Assinatura::observe(LogObserver::class);
        UsuarioDocumento::observe(LogObserver::class);
        UsuarioGrupo::observe(LogObserver::class);
    }
}
