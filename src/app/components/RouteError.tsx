import { isRouteErrorResponse, Link, useNavigate, useRouteError } from 'react-router';
import { AlertTriangle, Home, RefreshCw } from 'lucide-react';
import { Card } from './Card';
import { Button } from './Button';
import { EmptyState } from './States';

function isChunkError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  return /dynamically imported module|loading chunk|chunkloaderror/i.test(error.message);
}

/** Fallback de las rutas: reemplaza la pantalla de error fea de React Router. */
export function RouteError() {
  const error = useRouteError();
  const navigate = useNavigate();
  const chunk = isChunkError(error);
  const routeError = isRouteErrorResponse(error) ? error : null;

  const title = chunk
    ? 'El panel se actualizó'
    : routeError
      ? `Error ${routeError.status}`
      : 'Algo salió mal';
  const description = chunk
    ? 'Se publicó una versión nueva y tu navegador tiene la anterior cargada. Recargá la página para seguir.'
    : routeError
      ? routeError.statusText || 'No se pudo cargar esta sección.'
      : 'Ocurrió un error inesperado al cargar esta sección. Podés reintentar o volver al inicio.';

  const detail = error instanceof Error ? error.message : routeError ? String(routeError.data ?? '') : '';

  return (
    <Card>
      <EmptyState
        icon={<AlertTriangle className="w-6 h-6" />}
        title={title}
        description={description}
        action={
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button size="sm" onClick={() => window.location.reload()}>
              <RefreshCw className="w-4 h-4" />
              Recargar página
            </Button>
            <Button size="sm" variant="outline" onClick={() => navigate('/dashboard')}>
              <Home className="w-4 h-4" />
              Ir al inicio
            </Button>
          </div>
        }
      />
      {detail && <p className="px-4 pb-4 text-center text-xs text-muted-foreground break-words">{detail}</p>}
    </Card>
  );
}
