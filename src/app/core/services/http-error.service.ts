import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { catchError, throwError } from 'rxjs';

/**
 * Global HTTP error handler: shows a non-blocking toast instead of alert()
 * and rethrows so callers can still react to failures.
 */
export const httpErrorInterceptor: HttpInterceptorFn = (req, next) => {
  const toastr = inject(ToastrService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 0) {
        toastr.error('Network error: please check your connection and try again.', 'Connection failed');
      } else if (error.status === 401) {
        toastr.error('Your session has expired. Please log in again.', 'Unauthorized');
      } else if (error.status === 403) {
        toastr.error('You do not have permission to perform this action.', 'Forbidden');
      } else if (error.status === 404) {
        toastr.error('The requested resource was not found.', 'Not found');
      } else if (error.status >= 500) {
        toastr.error('A server error occurred. Please try again later.', 'Server error');
      } else {
        toastr.error(`${error.status} ${error.statusText || 'Request failed'}. Please try again.`);
      }
      return throwError(() => error);
    })
  );
};