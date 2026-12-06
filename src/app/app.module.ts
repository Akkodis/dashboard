import { APP_INITIALIZER, NgModule } from '@angular/core';
import { provideHttpClient, withInterceptors, withXhr } from '@angular/common/http';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { provideTranslateService } from '@ngx-translate/core';
import { provideTranslateHttpLoader } from '@ngx-translate/http-loader';
import { CoreModule } from './core/core.module';
import { SharedModule } from '@shared/shared.module';
import { BreadcrumbComponent, BreadcrumbItemDirective } from 'xng-breadcrumb';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { MatTableResponsiveDirective } from './modules/directives/mat-table-responsive.directive';
import { initializeKeycloak } from '@shared/utility/app.init';
import { KeycloakService } from 'keycloak-angular';
import { keycloakAuthInterceptor } from './core/guards/keycloak-client-auth-interceptor.service';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { httpErrorInterceptor } from '@core/services/http-error.service';
import { ToastrModule } from 'ngx-toastr';
import { NgxUiLoaderConfig, NgxUiLoaderModule, SPINNER } from 'ngx-ui-loader';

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

@NgModule({
  declarations: [AppComponent, MatTableResponsiveDirective],
  bootstrap: [AppComponent],
  imports: [AppRoutingModule,
    BrowserModule,
    BrowserAnimationsModule,
    ToastrModule.forRoot(),
    CoreModule,
    BreadcrumbComponent,
    BreadcrumbItemDirective,
    SharedModule,
    MatSnackBarModule,
    NgxUiLoaderModule.forRoot(ngxUiLoaderConfig)],
  providers: [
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
export class AppModule { }
