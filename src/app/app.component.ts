import { Component, ChangeDetectionStrategy } from '@angular/core'
import { MatIconRegistry } from '@angular/material/icon'
import { DomSanitizer } from '@angular/platform-browser'
import { TranslateService } from '@ngx-translate/core'
import { HeaderComponent } from './core/components/header/header.component';
import { SidebarComponent } from './core/components/sidebar/sidebar.component';
import { FooterComponent } from './core/components/footer/footer.component';
import { NgxUiLoaderModule } from 'ngx-ui-loader';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [HeaderComponent, SidebarComponent, FooterComponent, NgxUiLoaderModule]
})
export class AppComponent {
  title = 'fivegmeta';
  public isExpanded = true;
  supportedLanguages = ['en', 'fr']
  constructor (private translateservice: TranslateService,
    private matIconRegistry: MatIconRegistry,
    private domSanitizer: DomSanitizer
  ) {
    // Translation config (fallback language is set via provideTranslateService)
    this.translateservice.addLangs(this.supportedLanguages)
    const browserlang = this.translateservice.getBrowserLang() ?? 'en'
    this.translateservice.use(browserlang)

    // custom icons to mat-icon library

    this.matIconRegistry.addSvgIcon('twitter', this.domSanitizer.bypassSecurityTrustResourceUrl('assets/icons/twitter.svg'))
  }

  public toggleMenu () {
    this.isExpanded = !this.isExpanded;
  }
}
