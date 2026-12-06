import { DataService } from './../subtypes/data/data.services';
import { Component, DestroyRef, OnInit, ChangeDetectionStrategy, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { NavsearchService } from '@core/components/nav-search/navsearch.service';
import { KeycloakClientAutheService } from '@core/guards/keycloak-client-auth.service';
import { QuickAccessItem } from '@shared/interfaces/quick-access-item';
import { SubtypeData } from '@shared/interfaces/subtype';
import { FilterPipe } from '@shared/pipes/filter.pipe';
import { map, Observable } from 'rxjs';
import { AppServiceService } from '../profile/appService/app-service.service';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { MatToolbar } from '@angular/material/toolbar';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatMenu, MatMenuItem } from '@angular/material/menu';
import { MatDivider } from '@angular/material/list';
import { AsyncPipe } from '@angular/common';

@Component({
    selector: 'app-home',
    templateUrl: './home.component.html',
    styleUrls: ['./home.component.scss'],
    providers: [FilterPipe],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [MatProgressSpinner, MatToolbar, MatButton, RouterLink, MatIcon, MatMenu, MatMenuItem, MatDivider, AsyncPipe]
})
export class HomeComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);

  quickAccessItems$!: Observable<QuickAccessItem[]>;
  selected!: number;
  isLoading = false;
  searchText = '';

  constructor(private navSearchData: NavsearchService,
    private dataService: DataService,
    private appService: AppServiceService,
    private auth: KeycloakClientAutheService,
    private router: Router) { }

  ngOnInit(): void {
    // Check whether the user already has business information registered.
    this.auth.getUserId().then(currentUserId => {
      if (!currentUserId) {
        return;
      }
      this.appService.getBusinessInfoById(currentUserId)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(data => {
          if (data == null) {
            this.router.navigate(['/profile/business-info']);
          }
        });
    });

    this.quickAccessItems$ = this.dataService.createDb().pipe(
      map((data: SubtypeData) => {
        return data.quickAccessItems;
      })
    );

    this.navSearchData.currentSearchText
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(searched => {
        this.searchText = searched;
      });
  }

  onSelectCard(value: number) {
    this.selected = value;
  }
}