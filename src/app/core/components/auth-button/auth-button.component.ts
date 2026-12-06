import { DOCUMENT } from '@angular/common';
import { Component, Inject, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { KeycloakClientAutheService } from '@core/guards/keycloak-client-auth.service';

@Component({
    selector: 'app-auth-button',
    templateUrl: './auth-button.component.html',
    styleUrls: ['./auth-button.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class AuthButtonComponent implements OnInit {
  isLoggedIn!: Promise<boolean>;

  constructor(
    @Inject(DOCUMENT) public document: Document,
    public auth: KeycloakClientAutheService
  ) { }

  ngOnInit(): void {
    this.isLoggedIn = this.auth.isLoggedIn();
  }

  logout() {
    this.auth.logout();
  }

  login() {
    this.auth.login();
  }
}
