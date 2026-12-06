import { enableProdMode, APP_INITIALIZER, importProvidersFrom } from '@angular/core';


import { environment } from './environments/environment';
import { initializeKeycloak } from '@shared/utility/app.init';
import { KeycloakService } from 'keycloak-angular';
import { provideHttpClient, withXhr, withInterceptors } from '@angular/common/http';
import { keycloakAuthInterceptor } from './app/core/guards/keycloak-client-auth-interceptor.service';
import { httpErrorInterceptor } from '@core/services/http-error.service';
import { provideTranslateService } from '@ngx-translate/core';
import { provideTranslateHttpLoader } from '@ngx-translate/http-loader';
import { AppRoutingModule } from './app/app-routing.module';
import { BrowserModule, bootstrapApplication } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { ToastrModule } from 'ngx-toastr';
import { CoreModule } from './app/core/core.module';
import { BreadcrumbComponent, BreadcrumbItemDirective } from 'xng-breadcrumb';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { NgxUiLoaderModule, NgxUiLoaderConfig, SPINNER } from 'ngx-ui-loader';
import { AppComponent } from './app/app.component';

const ngxUiLoaderConfig: NgxUiLoaderConfig = {
  text: 'Loading...',
  textColor: '#FFFFFF',
  textPosition: 'center-center',
  bgsColor: '#7b1fa2',
  fgsColor: '#7b1fa2',
  fgsType: SPINNER.squareJellyBox,
  fgsSize: 100,
  hasProgressBar: true
}



if (environment.production) {
  enableProdMode();
}

bootstrapApplication(AppComponent, {
    providers: [
        importProvidersFrom(AppRoutingModule, BrowserModule, BrowserAnimationsModule, ToastrModule.forRoot(), CoreModule, BreadcrumbComponent, BreadcrumbItemDirective, MatSnackBarModule, NgxUiLoaderModule.forRoot(ngxUiLoaderConfig)),
        {
            provide: APP_INITIALIZER,
            useFactory: initializeKeycloak,
            multi: true,
            deps: [KeycloakService]
        },
        provideHttpClient(withXhr(), withInterceptors([keycloakAuthInterceptor, httpErrorInterceptor])),
        provideTranslateService({
            fallbackLang: 'en',
            loader: provideTranslateHttpLoader({ prefix: './assets/i18n/', suffix: '.json' })
        })
    ]
})
  .catch(err => console.error(err));
