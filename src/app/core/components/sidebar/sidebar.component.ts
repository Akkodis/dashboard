import { CUSTOM_ELEMENTS_SCHEMA, Component, EventEmitter, Input, OnInit, Output, ChangeDetectionStrategy } from '@angular/core';
import { NavigationService } from '@core/services/navigation.service';
import { RouteLink } from '@shared/interfaces/route-link';
import { MatSidenavContainer, MatSidenav, MatSidenavContent } from '@angular/material/sidenav';
import { NgClass } from '@angular/common';
import { MatList, MatListItem } from '@angular/material/list';
import { RouterLinkActive, RouterLink, RouterOutlet } from '@angular/router';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';
import { BreadcrumbComponent } from 'xng-breadcrumb';

@Component({
    selector: 'app-sidebar',
    templateUrl: './sidebar.component.html',
    styleUrls: ['./sidebar.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [MatSidenavContainer, MatSidenav, NgClass, MatList, MatListItem, RouterLinkActive, RouterLink, MatIcon, MatTooltip, MatSidenavContent, RouterOutlet, BreadcrumbComponent]
})
export class SidebarComponent implements OnInit {
  @Input() isExpanded: boolean = false;
  @Output() toggleMenu = new EventEmitter();
  constructor (private navigation: NavigationService) { /* DI only */ }
  public routeLinks: RouteLink[] = [
    { link: 'back', name: 'Back', icon: 'arrow_back' },
    { link: 'home', name: 'Home', icon: 'home' },
    { link: 'datacatalogue', name: 'Data catalogue', icon: 'dashboard' },
    { link: 'manage-subscription', name: 'Subscriptions', icon: 'subscriptions' },
    // { link: 'topics', name: 'My topics', icon: 'topic' }
    // todo : hide link in sidebar menu for demo
    { link: 'monitoring', name: 'Monitoring', icon: 'legend_toggle' }
    /*
    { link: 'serviceapi', name: 'Services', icon: 'api' },
    { link: 'costmanagement', name: 'Cost Management', icon: 'account_balance' },
    { link: 'logs', name: 'Logs', icon: 'receipt_long' },
    { link: 'news', name: 'News', icon: 'info' }
    */
  ];

  ngOnInit (): void {
  }

  isBackClicked (clickedButton: string) {
    if (clickedButton == 'Back') {
      this.navigation.back()
    }
  }
}
