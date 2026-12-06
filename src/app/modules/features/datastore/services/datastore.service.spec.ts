import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { environment } from 'environments/environment';
import { DataStoreService } from './datastore.service';

const BASE = environment.backendUrl.apiDataStore;

describe('DataStoreService (real API mode)', () => {
  let service: DataStoreService;
  let httpMock: HttpTestingController;
  const originalWithMockData = environment.withMockData;

  beforeEach(() => {
    environment.withMockData = false;
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(DataStoreService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    environment.withMockData = originalWithMockData;
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getAllTopics sends the X_Userinfo header', () => {
    service.getAllTopics('user-123').subscribe();
    const req = httpMock.expectOne(`${BASE}/topics`);
    expect(req.request.headers.get('X_Userinfo')).toBe('user-123');
    req.flush([]);
  });

  it('getTopicByName sends the X_Userinfo header', () => {
    service.getTopicByName('topic-a', 'user-123').subscribe();
    const req = httpMock.expectOne(`${BASE}/topics/topic-a`);
    expect(req.request.headers.get('X_Userinfo')).toBe('user-123');
    req.flush({});
  });

  it('deleteTopic sends the X_Userinfo header', () => {
    service.deleteTopic('topic-a', 'user-123').subscribe();
    const req = httpMock.expectOne(`${BASE}/topics/topic-a`);
    expect(req.request.method).toBe('DELETE');
    expect(req.request.headers.get('X_Userinfo')).toBe('user-123');
    req.flush({});
  });

  it('saveReservation sends the X_Userinfo header from the payload', () => {
    const payload = { X_Userinfo: 'user-123', instance_type: 'small' };
    service.saveReservation('mec-1', payload).subscribe();
    const req = httpMock.expectOne(`${BASE}/mecs/mec-1/instances`);
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.get('X_Userinfo')).toBe('user-123');
    req.flush({});
  });

  it('countDataflows forwards quadkey and dataSubType query params', () => {
    service.countDataflows('120210', 'cits', 'subtype-a').subscribe();
    const req = httpMock.expectOne(r => r.url === `${BASE}/dataflows/cits/query/count`);
    expect(req.request.params.get('quadkey')).toBe('120210');
    expect(req.request.params.get('dataSubType')).toBe('subtype-a');
    req.flush({ count: 0 });
  });

  it('countDataflows omits dataSubType when not provided', () => {
    service.countDataflows('120210', 'cits').subscribe();
    const req = httpMock.expectOne(r => r.url === `${BASE}/dataflows/cits/query/count`);
    expect(req.request.params.get('quadkey')).toBe('120210');
    expect(req.request.params.has('dataSubType')).toBe(false);
    req.flush({ count: 0 });
  });

  it('getDataflowIDs forwards quadkey and dataSubType query params', () => {
    service.getDataflowIDs('120210', 'cits', 'subtype-a').subscribe();
    const req = httpMock.expectOne(r => r.url === `${BASE}/dataflows/cits/query`);
    expect(req.request.params.get('quadkey')).toBe('120210');
    expect(req.request.params.get('dataSubType')).toBe('subtype-a');
    req.flush([]);
  });

  it('reserverTopic forwards query params and the X_Userinfo header', () => {
    service.reserverTopic('120210', 'cits', 'small', 'user-123', 'subtype-a').subscribe();
    const req = httpMock.expectOne(r => r.url === `${BASE}/topics/cits/query`);
    expect(req.request.method).toBe('POST');
    expect(req.request.params.get('instance_type')).toBe('small');
    expect(req.request.params.get('quadkey')).toBe('120210');
    expect(req.request.params.get('dataSubType')).toBe('subtype-a');
    expect(req.request.headers.get('X_Userinfo')).toBe('user-123');
    req.flush({});
  });
});