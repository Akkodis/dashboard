import { environment } from 'environments/environment';
import { KeycloakService } from 'keycloak-angular';

/**
 * Loads runtime configuration from `assets/config.json` and merges it over
 * the compiled environment defaults. This allows a single production build
 * to be configured per deployment (e.g. a Docker volume mount) without
 * rebuilding the image. Missing or invalid config falls back to defaults.
 */
export async function loadRuntimeConfig(): Promise<void> {
  try {
    const url = new URL('assets/config.json', document.baseURI).href;
    const response = await fetch(url, { cache: 'no-store' });
    if (!response.ok) {
      return;
    }
    const config = await response.json();
    const target = environment as Record<string, unknown>;
    for (const [key, value] of Object.entries(config)) {
      const current = target[key];
      if (value && typeof value === 'object' && !Array.isArray(value) &&
          current && typeof current === 'object' && !Array.isArray(current)) {
        Object.assign(current as Record<string, unknown>, value);
      } else {
        target[key] = value;
      }
    }
  } catch {
    // Keep the compiled defaults when no runtime config is available.
  }
}

/**
 * keycloak configuration => to connect to Keycloak server
 * config.url => the url of Keycloak server
 * config.realm => the realm created in Keycloak for the 5gmeta
 * config.clientId => the clientId created in Keycloak for this angular as a Keycloak client
 */
export const initializeKeycloak = (keycloak: KeycloakService) => {
  return async () => {
    // Runtime config must be applied before Keycloak reads environment.auth.
    await loadRuntimeConfig();
    return keycloak.init({
      config: {
        url: environment.auth.domain,
        realm: environment.auth.realm,
        clientId: environment.auth.clientId
      },
      bearerExcludedUrls: ['/assets'],
      initOptions: {
        checkLoginIframe: false,
        checkLoginIframeInterval: 25
      }
    });
  };
}