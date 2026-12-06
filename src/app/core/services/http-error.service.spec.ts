import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ToastrService } from 'ngx-toastr';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { httpErrorInterceptor } from './http-error.service';

describe('httpErrorInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let toastrMock: { error: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    toastrMock = { error: vi.fn() };
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([httpErrorInterceptor])),
        provideHttpClientTesting(),
        { provide: ToastrService, useValue: toastrMock }
      ]
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('shows a toast and rethrows on server errors', () => {
    let received: unknown;
    http.get('/api/test').subscribe({ error: e => { received = e; } });
    httpMock.expectOne('/api/test').flush('boom', { status: 500, statusText: 'Internal Server Error' });

    expect(toastrMock.error).toHaveBeenCalled();
    expect((received as { status: number }).status).toBe(500);
  });

  it('shows a session-expired toast on 401', () => {
    http.get('/api/test').subscribe({ error: () => {} });
    httpMock.expectOne('/api/test').flush('no', { status: 401, statusText: 'Unauthorized' });

    expect(toastrMock.error).toHaveBeenCalledWith(
      expect.stringContaining('session'),
      'Unauthorized'
    );
  });

  it('does not toast on success', () => {
    http.get('/api/test').subscribe();
    httpMock.expectOne('/api/test').flush({ ok: true });
    expect(toastrMock.error).not.toHaveBeenCalled();
  });
});