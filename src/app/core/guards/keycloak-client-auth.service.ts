import { Injectable, signal } from '@angular/core';
import { KeycloakService } from 'keycloak-angular';
import { KeycloakProfile } from 'keycloak-js';

@Injectable({
  providedIn: 'root',
})
export class KeycloakClientAutheService {
  /** Cached profile load: the Keycloak profile endpoint is hit at most once. */
  private profilePromise: Promise<KeycloakProfile> | null = null;
  private readonly profile = signal<KeycloakProfile | null>(null);

  /** Reactive view of the loaded user profile (null until loaded). */
  readonly userProfile = this.profile.asReadonly();

  constructor(private auth: KeycloakService) { }

  public isLoggedIn(): Promise<boolean> {
    return Promise.resolve(this.auth.isLoggedIn());
  }

  public login(): Promise<void> {
    return this.auth.login();
  }

  public logout(redirectUri?: string): Promise<void> {
    return this.auth.logout(redirectUri);
  }

  public loadUserProfile(): Promise<KeycloakProfile> {
    if (!this.profilePromise) {
      this.profilePromise = this.auth.loadUserProfile()
        .then(profile => {
          this.profile.set(profile);
          return profile;
        })
        .catch(error => {
          // Allow a retry after a failed load.
          this.profilePromise = null;
          throw error;
        });
    }
    return this.profilePromise;
  }

  /** The Keycloak user id (subject), loaded from the cached profile. */
  public async getUserId(): Promise<string> {
    const profile = await this.loadUserProfile();
    return profile.id ?? '';
  }

  public getToken(): Promise<string> {
    return this.auth.getToken();
  }

  public getUserName(): string {
    return this.auth.getUsername();
  }
}