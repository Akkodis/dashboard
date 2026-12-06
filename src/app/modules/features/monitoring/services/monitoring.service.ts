import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'environments/environment';
import { Observable } from 'rxjs';

/** Instant-query response shape of the Prometheus HTTP API. */
export interface PrometheusQueryResult {
  status: string;
  data: {
    resultType: string;
    result: Array<{
      metric: Record<string, string>;
      value: [number, string];
    }>;
  };
}

@Injectable({
  providedIn: 'root'
})
export class MonitoringService {
  private readonly BASE_URL = environment.backendUrl.apiMonitoring;
  private readonly apiUrl = environment.withMockData ? environment.backendUrl.apiMockData : this.BASE_URL;

  constructor(private http: HttpClient) { }

  getConsumedCits(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/cits`);
  }

  getConsumedDataFlow(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/dataflow`);
  }

  getTotalVolume(user: string): Observable<PrometheusQueryResult> {
    if (environment.withMockData) {
      return this.http.get<PrometheusQueryResult>(`${this.apiUrl}/totalVolume`);
    }
    const query = 'sum(increase(kafka_consumer_consumer_fetch_manager_metrics_bytes_consumed_total{client_id=~".*' + user.toUpperCase() + '.*",container="prometheus-jmx-exporter"}[30d]))/1000000';
    return this.queryPrometheus(query);
  }

  getTotalCost(user: string, dataPrice: number): Observable<PrometheusQueryResult> {
    if (environment.withMockData) {
      return this.http.get<PrometheusQueryResult>(`${this.apiUrl}/totalCost`);
    }
    const query = 'sum(increase(kafka_consumer_consumer_fetch_manager_metrics_bytes_consumed_total{client_id=~".*' + user.toUpperCase() + '.*",container="prometheus-jmx-exporter"}[30d]))*' + dataPrice + '/1000000';
    return this.queryPrometheus(query);
  }

  private queryPrometheus(query: string): Observable<PrometheusQueryResult> {
    const params = new HttpParams().set('query', query);
    return this.http.get<PrometheusQueryResult>(`${this.BASE_URL}/api/v1/query`, { params });
  }
}