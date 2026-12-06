import { DataStoreService } from 'app/modules/features/datastore/services/datastore.service';
import { Component, DestroyRef, OnInit, ChangeDetectionStrategy, OnDestroy, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, ActivatedRoute } from '@angular/router';
import { NavsearchService } from '@core/components/nav-search/navsearch.service';
import { QuickAccessItem } from '@shared/interfaces/quick-access-item';
import { Subscription, Observable, map } from 'rxjs';
import { DataService } from '../data/data.services';
import { SubtypeData } from '@shared/interfaces/subtype';
import { SubtypeCits } from './interfaces/subtype-city';
import { MatCard, MatCardActions } from '@angular/material/card';
import { NgClass, AsyncPipe } from '@angular/common';
import { MatList, MatListItem, MatDivider } from '@angular/material/list';
import { MatIcon } from '@angular/material/icon';
import { MatButton } from '@angular/material/button';
import { MatTooltip } from '@angular/material/tooltip';

@Component({
    selector: 'app-subtype-cits',
    templateUrl: './subtype-cits.component.html',
    styleUrls: ['./subtype-cits.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [MatCard, NgClass, MatList, MatListItem, MatIcon, MatDivider, MatCardActions, MatButton, MatTooltip, AsyncPipe]
})
export class SubtypeCitsComponent implements OnInit, OnDestroy {
  private readonly destroyRef = inject(DestroyRef);

  quickAccessItems$!: Observable<QuickAccessItem[]>;
  SubtypeCits$!: Observable<SubtypeCits[]>;
  searchSubscription!: Subscription;
  selected!: SubtypeCits;
  tile!: string;
  idMec!: string;
  readonly TYPE = 'cits';
  searchText = '';

  constructor(
    private router: Router,
    private navSearchData: NavsearchService,
    private dataService: DataService,
    private activeRoute: ActivatedRoute,
    private dataStoreService: DataStoreService
  ) { }

  ngOnInit(): void {
    this.activeRoute.queryParams.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.tile = params.tile;
    });

    this.dataStoreService.getMec(this.tile).subscribe(data => {
      this.idMec = data[0].id;
    });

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
    this.router.navigate(['/dataflow'], {
      queryParams: {
        type: this.TYPE,
        subType: value.name,
        icon: value.icon,
        tile: this.tile,
        idMec: this.idMec
      }
    });
  }
  ngOnDestroy(): void {
    this.searchSubscription.unsubscribe();
  }
}
