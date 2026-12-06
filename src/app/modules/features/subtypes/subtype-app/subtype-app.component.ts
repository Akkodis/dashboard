import { DataService } from './../data/data.services';
import { Component, OnInit, ChangeDetectionStrategy, OnDestroy } from '@angular/core';
import { NavsearchService } from '@core/components/nav-search/navsearch.service';
import { QuickAccessItem } from '@shared/interfaces/quick-access-item';
import { SubtypeData } from '@shared/interfaces/subtype';
import { map, Observable, Subscription } from 'rxjs';
import { SubtypeCits } from '../subtype-cits/interfaces/subtype-city';
import { MatToolbar } from '@angular/material/toolbar';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatMenuTrigger, MatMenu, MatMenuItem } from '@angular/material/menu';
import { RouterLink } from '@angular/router';
import { MatDivider, MatList, MatListItem } from '@angular/material/list';
import { MatCard, MatCardActions } from '@angular/material/card';
import { NgClass, AsyncPipe } from '@angular/common';
import { MatTooltip } from '@angular/material/tooltip';

@Component({
    selector: 'app-subtype-app',
    templateUrl: './subtype-app.component.html',
    styleUrls: ['./subtype-app.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [MatToolbar, MatButton, MatIcon, MatIconButton, MatMenuTrigger, MatMenu, RouterLink, MatMenuItem, MatDivider, MatCard, NgClass, MatList, MatListItem, MatCardActions, MatTooltip, AsyncPipe]
})
export class SubtypeAppComponent implements OnInit, OnDestroy {
  quickAccessItems$!: Observable<QuickAccessItem[]>;
  SubtypeCits$!: Observable<SubtypeCits[]>;
  selected!: SubtypeCits;
  searchText = '';
  searchSubscription!: Subscription;

  constructor(
    private navSearchData: NavsearchService,
    private dataService: DataService
  ) { }

  ngOnInit(): void {
    this.SubtypeCits$ = this.dataService.createDb().pipe(
      map((data: SubtypeData) => {
        return data.SubtypeCits;
      })
    );

    this.quickAccessItems$ = this.dataService.createDb().pipe(
      map((data: SubtypeData) => {
        return data.quickAccessItems;
      })
    );

    this.searchSubscription = this.navSearchData.currentSearchText.subscribe(
      (searched) => {
        this.searchText = searched;
      }
    );
  }

  onSelectCard(value: SubtypeCits) {
    this.selected = value;
  }

  ngOnDestroy(): void {
    this.searchSubscription.unsubscribe();
  }
}
