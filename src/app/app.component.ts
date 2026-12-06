import { Component, ChangeDetectionStrategy } from '@angular/core'
import { MatIconRegistry } from '@angular/material/icon'
import { DomSanitizer } from '@angular/platform-browser'
import { TranslateService } from '@ngx-translate/core'

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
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
