import { TestBed } from '@angular/core/testing';
import { KeycloakService } from 'keycloak-angular';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { KeycloakClientAutheService } from './keycloak-client-auth.service';

describe('KeycloakClientAutheService', () => {
  let service: KeycloakClientAutheService;
  let keycloakMock: { loadUserProfile: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    keycloakMock = {
      loadUserProfile: vi.fn().mockResolvedValue({ id: 'user-123', username: 'tester' })
    };
    TestBed.configureTestingModule({
      providers: [{ provide: KeycloakService, useValue: keycloakMock }]
    });
    service = TestBed.inject(KeycloakClientAutheService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('loads the profile only once across multiple calls', async () => {
    const [first, second] = await Promise.all([
      service.loadUserProfile(),
      service.loadUserProfile()
    ]);
    expect(first.id).toBe('user-123');
    expect(second.id).toBe('user-123');
    expect(keycloakMock.loadUserProfile).toHaveBeenCalledTimes(1);
  });

  it('getUserId resolves the profile id', async () => {
    await expect(service.getUserId()).resolves.toBe('user-123');
    expect(keycloakMock.loadUserProfile).toHaveBeenCalledTimes(1);
  });

  it('exposes the loaded profile as a signal', async () => {
    expect(service.userProfile()).toBeNull();
    await service.loadUserProfile();
    expect(service.userProfile()?.id).toBe('user-123');
  });

  it('allows a retry after a failed profile load', async () => {
    keycloakMock.loadUserProfile.mockRejectedValueOnce(new Error('network'));
    await expect(service.loadUserProfile()).rejects.toThrow('network');
    await expect(service.getUserId()).resolves.toBe('user-123');
    expect(keycloakMock.loadUserProfile).toHaveBeenCalledTimes(2);
  });
});