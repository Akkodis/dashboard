import { Component, OnInit, ViewChild, ElementRef, ChangeDetectionStrategy } from '@angular/core';

import { DataStoreService } from '../datastore/services/datastore.service';

import { Chart, ChartTypeRegistry } from 'chart.js/auto';
import 'chartjs-adapter-date-fns';
import ChartDatasourcePrometheusPlugin from 'chartjs-plugin-datasource-prometheus';
import { KeycloakClientAutheService } from '@core/guards/keycloak-client-auth.service';
import { MatTabChangeEvent } from '@angular/material/tabs';
import { MonitoringService } from './services/monitoring.service';
import { getElapsedDaysOfCurrentMonth } from '@core/utils';
import { ActivatedRoute, Router } from '@angular/router';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { environment } from 'environments/environment';

Chart.register(ChartDatasourcePrometheusPlugin);

const CLOUD_PROMETHEUS = 'http://52.47.105.88:30090';
const VICOM_PROMETHEUS = 'http://5gmeta.vicomtech.org/prometheus';
const MOCK_ENDPOINT = 'http://localhost:3000';

@Component({
    selector: 'app-monitoring',
    templateUrl: './monitoring.component.html',
    styleUrls: ['./monitoring.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class MonitoringComponent implements OnInit {
  @ViewChild('dataVolumeCanvas') dataVolumeCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('dataVolumeTotalCanvas') dataVolumeTotalCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('costCanvas') costCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('costTotalCanvas') costTotalCanvas!: ElementRef<HTMLCanvasElement>;

  currentUser: string;
  currentUserUpperCase: string;
  topics: string[];
  dataPrice: number; // € per MB
  totalVolume: number;
  totalCost: number;
  dataVolumeChart: Chart | null = null;
  dataVolumeTotalChart: Chart | null = null;
  costChart: Chart | null = null;
  costTotalChart: Chart | null = null;
  memoryUsageChart: Chart | null = null;
  cpuUsageChart: Chart | null = null;
  selectedDaysTotalVolume: number = 30;
  selectedDaysTopic: number = 30;
  allTopicLabel = 'All'
  // selectedTopic: string = this.route.snapshot.params.id ? this.route.snapshot.params.id : this.allTopicLabel;
  selectedTopic: string ;
  PerTopicChartTextLabel = 'Per topic';
  TotalConsumedChartTextLabel = 'Total';
  X_userInfo = '';
  dailyCostTextLabel = 'Daily';
  accumulatedCostTextLabel = 'Accumulated';
  availableDays: any[] = [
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
    this.X_userInfo = this.keycloakClientAutheService['auth']['_userProfile']['id'];
    this.currentUserUpperCase = this.currentUser.toUpperCase();
    this.dataPrice = 0.005;
  }

  private getPrometheusEndpoint(): string {
    return environment.withMockData ? MOCK_ENDPOINT : CLOUD_PROMETHEUS;
  }

  ngOnInit (): void {
    this.ngxUiLoader.start();
    this.dataStoreService.getAllTopics(this.X_userInfo).subscribe(topics => {
      this.topics = topics;
      // wait for Angular to render the *ngIf and canvas element
      setTimeout(() => {
        this.createDataVolumePerTopicChart();
        this.ngxUiLoader.stop();
      });
    });

    const idParam = this.route.snapshot.params.id;
    this.selectedTopic = idParam || this.allTopicLabel;

    this.monitoringService.getTotalVolume(this.currentUser).subscribe(data => {
      this.totalVolume = data.data.result[0].value[1]; // Check Promotheus' returned data
    })

    this.monitoringService.getTotalCost(this.currentUser, this.dataPrice).subscribe(data => {
      this.totalCost = data.data.result[0].value[1]; // Check Promotheus' returned data
    })
  }

  private createDataVolumePerTopicChart () {
    // Create volume chart
    // Create chart for all active topics
    const queries: string[] = [];
    const labels = new Map<string, string>();
    if (this.route.snapshot.params.id) {
      const query = this.getPerTopicConsumedQuery(this.route.snapshot.params.id);
      queries.push(query);
      labels.set(this.route.snapshot.params.id, this.route.snapshot.params.id);
    } else {
      for (const topic of this.topics) {
        const query = this.getPerTopicConsumedQuery(topic);
        queries.push(query);
        labels.set(topic, topic);
      }
    }
    if (this.dataVolumeChart != null) this.dataVolumeChart.destroy();
    // ensure canvas is rendered (e.g. after *ngIf or tab switch)
    setTimeout(() => {
      this.dataVolumeChart = this.createChart(this.dataVolumeCanvas.nativeElement, 'line', this.getPrometheusEndpoint(), queries, this.selectedDaysTopic, labels);
      this.dataVolumeChart?.update();
    });
  }

  private createDataVolumeTotalChart () {
    // Create chart for all topics for the month
    const totalVolumeQuery = this.getTotalConsumedQuery(this.selectedDaysTotalVolume);
    const totalLabel = new Map<string, string>([['undefined', 'Total consumption']]);
    if (this.dataVolumeTotalChart != null) this.dataVolumeTotalChart.destroy();
    setTimeout(() => {
      this.dataVolumeTotalChart = this.createChart(this.dataVolumeTotalCanvas.nativeElement, 'line', this.getPrometheusEndpoint(), totalVolumeQuery, this.selectedDaysTotalVolume, totalLabel, 10000);
      this.dataVolumeTotalChart?.update();
    });
  }

  private createCostCharts () {
    this.createDailyCostChart();
    this.createCostTotalChart();
  }

  private createDailyCostChart () {
    // Create daily cost chart

    const costQueries: string[] = [];
    const labels = new Map<string, string>();

    for (const topic of this.topics) {
      const query = 'kafka_consumer_consumer_fetch_manager_metrics_bytes_consumed_total{client_id=~".*' + topic + '.*",container="prometheus-jmx-exporter"}*' + this.dataPrice + '/1000000'
      costQueries.push(query);
      labels.set(topic, topic);
    }

    const dailyCostQuery = 'sum(increase(kafka_consumer_consumer_fetch_manager_metrics_bytes_consumed_total{client_id=~".*' + this.currentUserUpperCase + '.*",container="prometheus-jmx-exporter"}[1d]))*' + this.dataPrice + '/1000000';

    const dailyCostLabel = new Map<string, string>([['undefined', 'Daily cost']]);

    setTimeout(() => {
      this.costChart = this.createChart(this.costCanvas.nativeElement, 'bar', this.getPrometheusEndpoint(), dailyCostQuery, this.selectedDaysTotalVolume, dailyCostLabel, 86400);
      this.costChart?.update();
    });
  }

  updateTopicChart (topicLabel: string) {
    const queries: string[] = [];
    if (topicLabel === this.allTopicLabel) {
      for (const topic of this.topics) {
        const query = this.getPerTopicConsumedQuery(topic);
        queries.push(query);
      }
      this.router.navigate(['/monitoring'])
    } else {
      this.router.navigate(['/monitoring', topicLabel])
      this.createDataVolumePerTopicChart();
      queries[0] = this.getPerTopicConsumedQuery(topicLabel);
    }

    if (this.dataVolumeChart?.options?.plugins?.['datasource-prometheus']?.query !== undefined) {
      this.dataVolumeChart.options.plugins['datasource-prometheus'].query = queries;
    }
  }

  updateTopicChartTime (relativeDays: Number) {
    if (this.dataVolumeChart?.options?.plugins?.['datasource-prometheus']?.timeRange?.start !== undefined) {
      this.dataVolumeChart.options.plugins['datasource-prometheus'].timeRange.start = this.convertDaysToMiliSeconds(relativeDays)
    }
    this.dataVolumeChart?.update();
  }

  protected onSelectedTabChanged (event: MatTabChangeEvent) {
    this.costChart?.destroy();
    this.costTotalChart?.destroy();
    this.cpuUsageChart?.destroy();
    this.memoryUsageChart?.destroy();

    // Create cost charts
    if (event.tab.textLabel === 'Cost') {
      /* Give DOM time to render before creating charts */
      setTimeout(() => {
        this.createCostCharts();
      }, 100);
    }
  }

  protected onSelectedDataVolumeSubTabChanged (event: MatTabChangeEvent) {
    if (event.tab.textLabel === this.PerTopicChartTextLabel) {
      if (this.dataVolumeChart !== undefined) {
        this.updateTopicConsumedChart(this.selectedTopic)
      } else {
        this.createDataVolumePerTopicChart();
      }
    }

    if (event.tab.textLabel === this.TotalConsumedChartTextLabel) {
      if (this.dataVolumeTotalChart !== undefined) {
        this.updateTotalDataVolumeChart(this.selectedDaysTotalVolume)
      } else {
        this.createDataVolumeTotalChart();
      }
    }
  }

  private createCostTotalChart () {
    const totalCostQuery = 'sum(increase(kafka_consumer_consumer_fetch_manager_metrics_bytes_consumed_total{client_id=~".*' + this.currentUserUpperCase + '.*",container="prometheus-jmx-exporter"}[30d]))*' + this.dataPrice + '/1000000';

    const totalCostLabel = new Map<string, string>([['undefined', 'Accumulated cost']]);

    setTimeout(() => {
      this.costTotalChart = this.createChart(this.costTotalCanvas.nativeElement, 'line', this.getPrometheusEndpoint(), totalCostQuery, this.selectedDaysTotalVolume, totalCostLabel, 10000);
      this.costTotalChart?.update();
    });
  }

  protected onSelectedCostSubTabChanged (event: MatTabChangeEvent) {
    if (event.tab.textLabel === this.dailyCostTextLabel) {
      if (this.costChart !== undefined) {
        this.updateDailyCostChartTime(this.selectedDaysTopic)
      } else {
        this.createDailyCostChart();
      }
    }

    if (event.tab.textLabel === this.accumulatedCostTextLabel) {
      if (this.costTotalChart !== undefined) {
        this.updateTotalCostChart(this.selectedDaysTotalVolume)
      } else {
        this.createCostTotalChart();
      }
    }
  }

  private createChart(element: HTMLCanvasElement, type: keyof ChartTypeRegistry, endpoint: string, query: string | string[], range: number, labels?: Map<string, string>, step?: number) {
    const chart = new Chart(element, {
      // type : (Type of chart)
      type: type,
      data: { labels: [], datasets: [] }, // Values on X-Axis (empty if using Promotheus data source)
      options: {
        // aspectRatio: 2.5
        plugins: {
          'datasource-prometheus': {
            prometheus: {
              endpoint: endpoint,
              // endpoint: 'https://prometheus.demo.do.prometheus.io',
              // default value
              baseURL: '/api/v1'
            },
            // query: 'kafka_producer_producer_topic_metrics_byte_total{topic=~"5GMETA_1000.*"}',
            query: query,
            timeRange: {
              type: 'relative',

              // from 24 hours ago to now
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
    return chart;
  }

  updateTotalCostChart (relativeDays: Number) {
    if (this.costTotalChart?.options?.plugins?.['datasource-prometheus']?.timeRange?.start !== undefined) {
      this.costTotalChart.options.plugins['datasource-prometheus'].timeRange.start = this.convertDaysToMiliSeconds(relativeDays)
    }
    if (this.costTotalChart?.options?.plugins?.['datasource-prometheus']?.query !== undefined) {
      this.costTotalChart.options.plugins['datasource-prometheus'].query = this.getTotalCostQuery(relativeDays);
    }

    this.costTotalChart?.update();
  }

  updateTopicCostChart (topicLabel: string) {
    const queries: string[] = [];
    if (topicLabel === this.allTopicLabel) {
      for (const topic of this.topics) {
        const query = this.getPerTopicCostQuery(topic);
        queries.push(query);
      }
    } else {
      queries[0] = this.getPerTopicCostQuery(topicLabel);
    }

    if (this.costChart?.options?.plugins?.['datasource-prometheus']?.query !== undefined) {
      this.costChart.options.plugins['datasource-prometheus'].query = queries;
    }
    this.costChart?.update();
  }

  updateDailyCostChartTime (relativeDays: Number) {
    if (this.costChart?.options?.plugins?.['datasource-prometheus']?.timeRange?.start !== undefined) {
      this.costChart.options.plugins['datasource-prometheus'].timeRange.start = this.convertDaysToMiliSeconds(relativeDays)
    }
    this.costChart?.update();
  }

  updateTotalDataVolumeChart (relativeDays: Number) {
    if (this.dataVolumeTotalChart?.options?.plugins?.['datasource-prometheus']?.timeRange?.start !== undefined) {
      this.dataVolumeTotalChart.options.plugins['datasource-prometheus'].timeRange.start = this.convertDaysToMiliSeconds(relativeDays)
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
        const query = this.getPerTopicConsumedQuery(topic);
        queries.push(query);
      }
      this.router.navigate(['/monitoring'])
    } else {
      this.router.navigate([`/monitoring/+${topicLabel}`]);
      this.router.navigate(['/monitoring', topicLabel])
      this.createDataVolumePerTopicChart();
      queries[0] = this.getPerTopicConsumedQuery(topicLabel);
    }

    if (this.dataVolumeChart?.options?.plugins?.['datasource-prometheus']?.query !== undefined) {
      this.dataVolumeChart.options.plugins['datasource-prometheus'].query = queries;
    }

    this.dataVolumeChart?.update();
  }

  updateTopicConsumedChartTime (relativeDays: Number) {
    if (this.dataVolumeChart?.options?.plugins?.['datasource-prometheus']?.timeRange?.start !== undefined) {
      this.dataVolumeChart.options.plugins['datasource-prometheus'].timeRange.start = this.convertDaysToMiliSeconds(relativeDays)
    }
    this.dataVolumeChart?.update();
  }

  getTotalConsumedQuery (days: Number) {
    return 'sum(increase(kafka_consumer_consumer_fetch_manager_metrics_bytes_consumed_total{client_id=~".*' + this.currentUserUpperCase + '.*",container="prometheus-jmx-exporter"}[' + Number(days) + 'd]))/1000000';
  }

  getPerTopicConsumedQuery (topic: string) {
    return 'kafka_consumer_consumer_fetch_manager_metrics_bytes_consumed_total{client_id=~".*' + topic + '.*",container="prometheus-jmx-exporter"}/1000000'
  }

  getTotalCostQuery (days: Number) {
    return 'sum(increase(kafka_consumer_consumer_fetch_manager_metrics_bytes_consumed_total{client_id=~".*' + this.currentUserUpperCase + '.*",container="prometheus-jmx-exporter"}[' + Number(days) + 'd]))*' + this.dataPrice + '/1000000';
  }

  getPerTopicCostQuery (topic: string) {
    return 'sum(increase(kafka_consumer_consumer_fetch_manager_metrics_bytes_consumed_total{client_id=~".*' + topic + '.*",container="prometheus-jmx-exporter"}[1d]))*' + this.dataPrice + '/1000000';
  }

  convertDaysToMiliSeconds (days: Number) {
    return -24 * Number(days) * 60 * 60 * 1000;
  }
}
