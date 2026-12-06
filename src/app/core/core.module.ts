import { NgModule, Optional, SkipSelf } from '@angular/core';
import {} from '@angular/common/http';
import { ScreenService } from './services/screen.service';

import { MainLayoutComponent } from './components/main-layout/main-layout.component';
import { MaterialModule } from '@shared/material.module';
import { RouterModule } from '@angular/router';
import { SidebarComponent } from './components/sidebar/sidebar.component';
import { HeaderComponent } from './components/header/header.component';
import { FooterComponent } from './components/footer/footer.component';
import { TranslatePipe, TranslateDirective } from '@ngx-translate/core';
import { NavSearchComponent } from '@core/components';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { EnsureModuleLoadedOnceGuard } from './guards/ensure-module-loaded-once.guard';
import { DirectivesModule } from 'app/modules/directives/directives.module';
import { AuthButtonComponent } from './components/auth-button/auth-button.component';
import { BreadcrumbComponent, BreadcrumbItemDirective } from 'xng-breadcrumb';

@NgModule({
  declarations: [
    MainLayoutComponent,
    SidebarComponent,
    HeaderComponent,
    FooterComponent,
    NavSearchComponent,
    AuthButtonComponent
  ],
  imports: [
    // HttpClientModule,
    CommonModule,
    MaterialModule,
    RouterModule,
    TranslatePipe,
    TranslateDirective,
    FormsModule,
    DirectivesModule,
    BreadcrumbComponent,
    BreadcrumbItemDirective
  ],
  providers: [
    ScreenService
  ],
  exports: [
    MainLayoutComponent,
    SidebarComponent,
    HeaderComponent,
    FooterComponent,
    TranslatePipe,
    TranslateDirective,
    NavSearchComponent
  ]
})
export class CoreModule extends EnsureModuleLoadedOnceGuard {
  constructor (@Optional() @SkipSelf() parentModule: CoreModule) {
    super(parentModule);
  }
}
