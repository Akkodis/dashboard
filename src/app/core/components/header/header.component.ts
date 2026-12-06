import { Component, EventEmitter, OnInit, Output, ChangeDetectionStrategy } from '@angular/core'
import { Router } from '@angular/router'
import { KeycloakClientAutheService } from '@core/guards/keycloak-client-auth.service';
import { ScreenService } from '@core/services/screen.service'
import { ScreenLargeDirective } from '../../../modules/directives/screen-large.directive';
import { MatToolbar, MatToolbarRow } from '@angular/material/toolbar';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatMenuTrigger, MatMenu, MatMenuItem } from '@angular/material/menu';
import { MatDivider } from '@angular/material/list';
import { AuthButtonComponent } from '../auth-button/auth-button.component';
import { ScreenBelowLargeDirective } from '../../../modules/directives/screen-below-large.directive';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'app-header',
    templateUrl: './header.component.html',
    styleUrls: ['./header.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [ScreenLargeDirective, MatToolbar, MatToolbarRow, MatIconButton, MatIcon, MatMenuTrigger, MatMenu, MatMenuItem, MatDivider, AuthButtonComponent, ScreenBelowLargeDirective, TranslatePipe]
})
export class HeaderComponent implements OnInit {
  @Output() toggleSidenav = new EventEmitter<void>();
  @Output() toggleMenu = new EventEmitter();

  firstname = '';
  lastname = '';
  username = '';
  constructor(
    private router: Router,
    public screenService: ScreenService,
    public keycloakService: KeycloakClientAutheService) { }

  async ngOnInit() {
    const isLoggin = await this.keycloakService.isLoggedIn();
    if (isLoggin) {
      const { firstName, lastName } = await this.keycloakService.loadUserProfile() ?? '';
      this.firstname = firstName ?? '';
      this.lastname = lastName ?? '';
      this.username = this.keycloakService.getUserName();
    }
  }

  public logout() {
    this.keycloakService.logout();
    this.router.navigate(['/']);
  }

  public onProfile() {
    this.router.navigate(['profile'])
  }

  onHelp() {
  }
}
