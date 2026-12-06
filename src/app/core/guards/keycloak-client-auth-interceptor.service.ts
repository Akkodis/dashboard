import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { KeycloakClientAutheService } from '@core/guards/keycloak-client-auth.service';
import { exhaustMap, from, take } from 'rxjs';

/** Attaches the Keycloak bearer token to outgoing requests when available. */
export const keycloakAuthInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(KeycloakClientAutheService);

  return from(auth.getToken()).pipe(
    take(1),
    exhaustMap(token => {
      if (!token) {
        return next(req);
      }
      return next(req.clone({
        setHeaders: { Authorization: `Bearer ${token}` }
      }));
    })
  );
};