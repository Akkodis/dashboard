import { Component, DestroyRef, ElementRef, Injector, OnInit, ViewChild, afterNextRender, inject, OnDestroy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { DataStoreService } from '../datastore/services/datastore.service';

import { Chart, ChartTypeRegistry } from 'chart.js/auto';
import 'chartjs-adapter-date-fns';
import ChartDatasourcePrometheusPlugin from 'chartjs-plugin-datasource-prometheus';
import { KeycloakClientAutheService } from '@core/guards/keycloak-client-auth.service';
import { MatTabChangeEvent, MatTabGroup, MatTab } from '@angular/material/tabs';
import { MonitoringService } from './services/monitoring.service';
import { getElapsedDaysOfCurrentMonth } from '@core/utils';
import { ActivatedRoute, Router } from '@angular/router';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { environment } from 'environments/environment';
import { MatCard, MatCardTitle, MatCardContent } from '@angular/material/card';
import { MatLabel, MatFormField } from '@angular/material/form-field';
import { MatSelect } from '@angular/material/select';
import { FormsModule } from '@angular/forms';
import { MatOption } from '@angular/material/autocomplete';
import { DecimalPipe } from '@angular/common';

Chart.register(ChartDatasourcePrometheusPlugin);

/** Tab indexes (stable across translations, unlike tab labels). */
const TAB_DATA_VOLUME = 0;
const TAB_COST = 1;
const SUBTAB_PER_TOPIC = 0;
const SUBTAB_TOTAL = 1;
const SUBTAB_DAILY_COST = 0;
const SUBTAB_ACCUMULATED_COST = 1;

@Component({
    selector: 'app-monitoring',
    templateUrl: './monitoring.component.html',
    styleUrls: ['./monitoring.component.scss'],
    imports: [MatTabGroup, MatTab, MatCard, MatCardTitle, MatCardContent, MatLabel, MatFormField, MatSelect, FormsModule, MatOption, DecimalPipe]
})
export class MonitoringComponent implements OnInit, OnDestroy {
  @ViewChild('dataVolumeCanvas') dataVolumeCanvas?: ElementRef<HTMLCanvasElement>;
  @ViewChild('dataVolumeTotalCanvas') dataVolumeTotalCanvas?: ElementRef<HTMLCanvasElement>;
  @ViewChild('costCanvas') costCanvas?: ElementRef<HTMLCanvasElement>;
  @ViewChild('costTotalCanvas') costTotalCanvas?: ElementRef<HTMLCanvasElement>;

  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);

  currentUser: string;
  currentUserUpperCase: string;
  topics: string[] = [];
  /** Price of consumed data in € per MB. */
  readonly dataPrice = 0.005;
  totalVolume = 0;
  totalCost = 0;
  dataVolumeChart: Chart | null = null;
  dataVolumeTotalChart: Chart | null = null;
  costChart: Chart | null = null;
  costTotalChart: Chart | null = null;
  selectedDaysTotalVolume = 30;
  selectedDaysTopic = 30;
  readonly allTopicLabel = 'All';
  selectedTopic: string;
  readonly PerTopicChartTextLabel = 'Per topic';
  readonly TotalConsumedChartTextLabel = 'Total';
  X_userInfo = '';
  readonly dailyCostTextLabel = 'Daily';
  readonly accumulatedCostTextLabel = 'Accumulated';
  availableDays: Array<{ label: string; value: number }> = [
    { label: 'Last 1 day', value: 1 },
    { label: 'Last 3 days', value: 3 },
    { label: 'Last 7 days', value: 7 },
    { label: 'Last 30 days', value: 30 },
    { label: 'Current month', value: getElapsedDaysOfCurrentMonth() }
  ];

  constructor (
    private dataStoreService: DataStoreService,
    private monitoringService: MonitoringService,
    private keycloakClientAutheService: KeycloakClientAutheService,
    private ngxUiLoader: NgxUiLoaderService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.currentUser = this.keycloakClientAutheService.getUserName();
    this.currentUserUpperCase = this.currentUser.toUpperCase();
    this.selectedTopic = this.route.snapshot.params['id'] || this.allTopicLabel;
  }

  private getPrometheusEndpoint(): string {
    return environment.withMockData ? environment.backendUrl.apiMockData : environment.backendUrl.apiPrometheus;
  }

  ngOnInit (): void {
    this.ngxUiLoader.start();

    this.keycloakClientAutheService.getUserId().then(userId => {
      this.X_userInfo = userId;
      this.dataStoreService.getAllTopics(userId)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(topics => {
          this.topics = topics;
          // Wait for Angular to render the @if block and the canvas element.
          afterNextRender(() => {
            this.createDataVolumePerTopicChart();
            this.ngxUiLoader.stop();
          }, { injector: this.injector });
        });
    });

    this.monitoringService.getTotalVolume(this.currentUser)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(data => {
        this.totalVolume = Number(data.data.result[0]?.value[1] ?? 0);
      });

    this.monitoringService.getTotalCost(this.currentUser, this.dataPrice)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(data => {
        this.totalCost = Number(data.data.result[0]?.value[1] ?? 0);
      });
  }

  ngOnDestroy (): void {
    this.dataVolumeChart?.destroy();
    this.dataVolumeTotalChart?.destroy();
    this.costChart?.destroy();
    this.costTotalChart?.destroy();
  }

  private createDataVolumePerTopicChart () {
    const queries: string[] = [];
    const labels = new Map<string, string>();
    const topicParam = this.route.snapshot.params['id'];
    if (topicParam) {
      queries.push(this.getPerTopicConsumedQuery(topicParam));
      labels.set(topicParam, topicParam);
    } else {
      for (const topic of this.topics) {
        queries.push(this.getPerTopicConsumedQuery(topic));
        labels.set(topic, topic);
      }
    }
    this.dataVolumeChart?.destroy();
    this.dataVolumeChart = null;
    afterNextRender(() => {
      const canvas = this.dataVolumeCanvas?.nativeElement;
      if (!canvas) { return; }
      this.dataVolumeChart = this.createChart(canvas, 'line', this.getPrometheusEndpoint(), queries, this.selectedDaysTopic, labels);
    }, { injector: this.injector });
  }

  private createDataVolumeTotalChart () {
    const totalVolumeQuery = this.getTotalConsumedQuery(this.selectedDaysTotalVolume);
    const totalLabel = new Map<string, string>([['undefined', 'Total consumption']]);
    this.dataVolumeTotalChart?.destroy();
    this.dataVolumeTotalChart = null;
    afterNextRender(() => {
      const canvas = this.dataVolumeTotalCanvas?.nativeElement;
      if (!canvas) { return; }
      this.dataVolumeTotalChart = this.createChart(canvas, 'line', this.getPrometheusEndpoint(), totalVolumeQuery, this.selectedDaysTotalVolume, totalLabel, 10000);
    }, { injector: this.injector });
  }

  private createCostCharts () {
    this.createDailyCostChart();
    this.createCostTotalChart();
  }

  private createDailyCostChart () {
    const dailyCostQuery = 'sum(increase(kafka_consumer_consumer_fetch_manager_metrics_bytes_consumed_total{client_id=~".*' + this.currentUserUpperCase + '.*",container="prometheus-jmx-exporter"}[1d]))*' + this.dataPrice + '/1000000';
    const dailyCostLabel = new Map<string, string>([['undefined', 'Daily cost']]);

    this.costChart?.destroy();
    this.costChart = null;
    afterNextRender(() => {
      const canvas = this.costCanvas?.nativeElement;
      if (!canvas) { return; }
      this.costChart = this.createChart(canvas, 'bar', this.getPrometheusEndpoint(), dailyCostQuery, this.selectedDaysTotalVolume, dailyCostLabel, 86400);
    }, { injector: this.injector });
  }

  private createCostTotalChart () {
    const totalCostQuery = this.getTotalCostQuery(this.selectedDaysTotalVolume);
    const totalCostLabel = new Map<string, string>([['undefined', 'Accumulated cost']]);

    this.costTotalChart?.destroy();
    this.costTotalChart = null;
    afterNextRender(() => {
      const canvas = this.costTotalCanvas?.nativeElement;
      if (!canvas) { return; }
      this.costTotalChart = this.createChart(canvas, 'line', this.getPrometheusEndpoint(), totalCostQuery, this.selectedDaysTotalVolume, totalCostLabel, 10000);
    }, { injector: this.injector });
  }

  protected onSelectedTabChanged (event: MatTabChangeEvent) {
    if (event.index === TAB_COST) {
      this.createCostCharts();
    }
  }

  protected onSelectedDataVolumeSubTabChanged (event: MatTabChangeEvent) {
    if (event.index === SUBTAB_PER_TOPIC) {
      if (this.dataVolumeChart) {
        this.updateTopicConsumedChart(this.selectedTopic);
      } else {
        this.createDataVolumePerTopicChart();
      }
    } else if (event.index === SUBTAB_TOTAL) {
      if (this.dataVolumeTotalChart) {
        this.updateTotalDataVolumeChart(this.selectedDaysTotalVolume);
      } else {
        this.createDataVolumeTotalChart();
      }
    }
  }

  protected onSelectedCostSubTabChanged (event: MatTabChangeEvent) {
    if (event.index === SUBTAB_DAILY_COST) {
      if (this.costChart) {
        this.updateDailyCostChartTime(this.selectedDaysTopic);
      } else {
        this.createDailyCostChart();
      }
    } else if (event.index === SUBTAB_ACCUMULATED_COST) {
      if (this.costTotalChart) {
        this.updateTotalCostChart(this.selectedDaysTotalVolume);
      } else {
        this.createCostTotalChart();
      }
    }
  }

  private createChart(element: HTMLCanvasElement, type: keyof ChartTypeRegistry, endpoint: string, query: string | string[], range: number, labels?: Map<string, string>, step?: number) {
    return new Chart(element, {
      type: type,
      data: { labels: [], datasets: [] }, // Values on X-Axis (empty when using the Prometheus data source)
      options: {
        plugins: {
          'datasource-prometheus': {
            prometheus: {
              endpoint: endpoint,
              baseURL: '/api/v1'
            },
            query: query,
            timeRange: {
              type: 'relative',
              start: -24 * range * 60 * 60 * 1000,
              end: 0,
              step: step
            },
            // Hook to customise the label
            findInLabelMap: (serie) => {
              if (serie?.labels?.client_id === undefined) {
                return labels!.get('undefined');
              } else {
                const clientId = serie?.labels?.client_id;
                // Try to match client_id against known labels (topics)
                for (const label of labels!.keys()) {
                  if (clientId?.includes(label)) {
                    return labels!.get(label);
                  }
                }
                // If no exact match found, try to extract the topic name (last part after hyphen or dot)
                const topicMatch = clientId?.split(/[-._]/)?.pop();
                if (topicMatch && labels!.has(topicMatch)) {
                  return labels!.get(topicMatch);
                }
                // Last resort: return just the client_id value without any prefix
                return clientId || serie?.metric?.toString();
              }
            }
          }
        }
      }
    });
  }

  updateTotalCostChart (relativeDays: number) {
    if (this.costTotalChart?.options?.plugins?.['datasource-prometheus']?.timeRange?.start !== undefined) {
      this.costTotalChart.options.plugins['datasource-prometheus'].timeRange.start = this.convertDaysToMiliSeconds(relativeDays);
    }
    if (this.costTotalChart?.options?.plugins?.['datasource-prometheus']?.query !== undefined) {
      this.costTotalChart.options.plugins['datasource-prometheus'].query = this.getTotalCostQuery(relativeDays);
    }
    this.costTotalChart?.update();
  }

  updateDailyCostChartTime (relativeDays: number) {
    if (this.costChart?.options?.plugins?.['datasource-prometheus']?.timeRange?.start !== undefined) {
      this.costChart.options.plugins['datasource-prometheus'].timeRange.start = this.convertDaysToMiliSeconds(relativeDays);
    }
    this.costChart?.update();
  }

  updateTotalDataVolumeChart (relativeDays: number) {
    if (this.dataVolumeTotalChart?.options?.plugins?.['datasource-prometheus']?.timeRange?.start !== undefined) {
      this.dataVolumeTotalChart.options.plugins['datasource-prometheus'].timeRange.start = this.convertDaysToMiliSeconds(relativeDays);
    }
    if (this.dataVolumeTotalChart?.options?.plugins?.['datasource-prometheus']?.query !== undefined) {
      this.dataVolumeTotalChart.options.plugins['datasource-prometheus'].query = this.getTotalConsumedQuery(relativeDays);
    }
    this.dataVolumeTotalChart?.update();
  }

  updateTopicConsumedChart (topicLabel: string) {
    const queries: string[] = [];
    if (topicLabel === this.allTopicLabel) {
      for (const topic of this.topics) {
        queries.push(this.getPerTopicConsumedQuery(topic));
      }
      this.router.navigate(['/monitoring']);
    } else {
      queries.push(this.getPerTopicConsumedQuery(topicLabel));
      this.router.navigate(['/monitoring', topicLabel]);
    }

    if (this.dataVolumeChart?.options?.plugins?.['datasource-prometheus']?.query !== undefined) {
      this.dataVolumeChart.options.plugins['datasource-prometheus'].query = queries;
    }
    this.dataVolumeChart?.update();
  }

  updateTopicChartTime (relativeDays: number) {
    if (this.dataVolumeChart?.options?.plugins?.['datasource-prometheus']?.timeRange?.start !== undefined) {
      this.dataVolumeChart.options.plugins['datasource-prometheus'].timeRange.start = this.convertDaysToMiliSeconds(relativeDays);
    }
    this.dataVolumeChart?.update();
  }

  getTotalConsumedQuery (days: number) {
    return 'sum(increase(kafka_consumer_consumer_fetch_manager_metrics_bytes_consumed_total{client_id=~".*' + this.currentUserUpperCase + '.*",container="prometheus-jmx-exporter"}[' + days + 'd]))/1000000';
  }

  getPerTopicConsumedQuery (topic: string) {
    return 'kafka_consumer_consumer_fetch_manager_metrics_bytes_consumed_total{client_id=~".*' + topic + '.*",container="prometheus-jmx-exporter"}/1000000';
  }

  getTotalCostQuery (days: number) {
    return 'sum(increase(kafka_consumer_consumer_fetch_manager_metrics_bytes_consumed_total{client_id=~".*' + this.currentUserUpperCase + '.*",container="prometheus-jmx-exporter"}[' + days + 'd]))*' + this.dataPrice + '/1000000';
  }

  convertDaysToMiliSeconds (days: number) {
    return -24 * days * 60 * 60 * 1000;
  }
}