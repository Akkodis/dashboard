import { environment } from 'environments/environment';
import { Reservation } from '@shared/interfaces/reservation';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { dataFlowData } from '../models/dataflow-data.model';
import { Sla } from '@shared/interfaces/sla';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class DataStoreService {
  private readonly BASE_URL = environment.backendUrl.apiDataStore;

  constructor(private http: HttpClient) { }

  private getBaseUrl(): string {
    return environment.withMockData ? environment.backendUrl.apiMockData : this.BASE_URL;
  }

  /** HttpHeaders is immutable: always build a new instance instead of mutating. */
  private userHeaders(userInfo: string): HttpHeaders {
    return new HttpHeaders({ X_Userinfo: userInfo });
  }

  private dataflowQueryParams(quadkey: string, dataSubType?: string): HttpParams {
    let params = new HttpParams().set('quadkey', quadkey);
    if (dataSubType !== undefined) {
      params = params.set('dataSubType', dataSubType);
    }
    return params;
  }

  getTile(): Observable<string[]> {
    if (environment.withMockData) {
      return this.http.get<Array<{ id: string }>>(`${this.getBaseUrl()}/mec/tile`).pipe(
        map(tiles => tiles.map(t => t.id))
      );
    }

    return this.http.get<string[]>(`${this.BASE_URL}/mec/tile`);
  }

  getDataTypesInTile(tile: string): Observable<any[]> {
    if (environment.withMockData) {
      // json-server stores datatypes as an array of objects { id: tile, data: [...] }
      // query by id and return the nested 'data' array or an empty array if not found
      return this.http.get<Array<{ id: string; data: any[] }>>(`${this.getBaseUrl()}/datatypes`, { params: new HttpParams().set('id', tile) }).pipe(
        map(res => (res && res.length) ? res[0].data : [])
      );
    }

    return this.http.get<any[]>(`${this.BASE_URL}/datatypes/${tile}`);
  }

  getDatatypeProperties(dataType: string): Observable<any> {
    if (environment.withMockData) {
      // Use datatypesProperties endpoint for mock data
      return this.http.get<any>(`${this.getBaseUrl()}/datatypesProperties/${dataType}`).pipe(
        map(res => res.subtypes)
      );
    }
    return this.http.get<any>(`${this.BASE_URL}/datatypes/${dataType}/properties`);
  }

  countDataflows(quadkey: string, dataType: string, dataSubType?: string): Observable<any> {
    if (environment.withMockData) {
      // for the use of mockData
      return this.http.get<any>(`${this.getBaseUrl()}/SubtypeCits`).pipe(
        map(res => res.count)
      );
    }

    const params = this.dataflowQueryParams(quadkey, dataSubType);
    return this.http.get(`${this.BASE_URL}/dataflows/${dataType}/query/count`, { params });
  }

  getDataflowIDs(quadkey: string, dataType: string, dataSubType?: string): Observable<any> {
    if (environment.withMockData) {
      // for the use of mockData
      return this.http.get<any>(`${this.getBaseUrl()}/SubtypeCitsquery`).pipe(
        map(res => res.map((item: { id: string }) => item.id))
      );
    }

    const params = this.dataflowQueryParams(quadkey, dataSubType);
    return this.http.get(`${this.getBaseUrl()}/dataflows/${dataType}/query`, { params });
  }

  getDataFlowById(id: number): Observable<dataFlowData> {
    if (environment.withMockData) {
      // for the use of mockData
      return this.http.get<dataFlowData>(`${this.getBaseUrl()}/${id}`);
    }
    return this.http.get<dataFlowData>(`${this.BASE_URL}/dataflow-api/dataflows/${id}`);
  }

  getMec(tile: string): Observable<any> {
    if (environment.withMockData) {
      return this.http.get<any>(`${this.getBaseUrl()}/mectile/${tile}`).pipe(
        map(data => [data]) // Return as array instead of object
      );
    }
    return this.http.get<any>(`${this.BASE_URL}/mec/tile/${tile}`);
  }

  getInstanceTypes(mecID: string): Observable<Sla[]> {
    if (environment.withMockData) {
      return this.http.get<Array<{ id: string; types: Sla[] }>>(`${this.getBaseUrl()}/mecs`, { params: new HttpParams().set('id', mecID) }).pipe(
        map(res => (res && res.length) ? res[0].types : [])
      );
    }
    return this.http.get<Sla[]>(`${this.BASE_URL}/mecs/${mecID}/types`);
  }

  saveReservation(idMec: string, data: any): Observable<Reservation> {
    return this.http.post<Reservation>(
      `${this.getBaseUrl()}/mecs/${idMec}/instances`,
      data,
      { headers: this.userHeaders(data.X_Userinfo) }
    );
  }

  deleteDeployedInstance(idReservation: string, idMec: string): Observable<any> {
    return this.http.delete<any>(
      `${this.getBaseUrl()}/mecs/${idMec}/instances/${idReservation}`
    );
  }

  deleteTopic(topicName: string, userInfo: string): Observable<any> {
    return this.http.delete<any>(
      `${this.getBaseUrl()}/topics/${topicName}`,
      { headers: this.userHeaders(userInfo) }
    );
  }

  getDeployedInstances(idMec: string): Observable<Reservation[]> {
    if (environment.withMockData) {
      return this.http.get<Array<{ id: string; instances: Reservation[] }>>
        (`${this.getBaseUrl()}/mecs`, { params: new HttpParams().set('id', idMec) })
        .pipe(
          map(res => (res && res.length) ? res[0].instances : [])
        );
    }
    return this.http.get<Reservation[]>(`${this.BASE_URL}/mecs/${idMec}/instances`);
  }

  getTopicByName(topicName: string, userInfo: string): Observable<any> {
    if (environment.withMockData) {
      // json‑server mock backend only exposes a flat array of topic strings so
      // doing a GET /topics/:name returns 404. the topic detail component does
      // not actually use the returned object yet, it just needs the name, so
      // return an observable that emits a simple object and completes.
      return of({ name: topicName });
    }

    return this.http.get<any>(`${this.getBaseUrl()}/topics/${topicName}`, { headers: this.userHeaders(userInfo) });
  }

  getAllTopics(userInfo: string): Observable<string[]> {
    return this.http.get<string[]>(`${this.getBaseUrl()}/topics`, { headers: this.userHeaders(userInfo) });
  }

  reserverTopic(
    tile: string,
    datatype: string,
    instanceType: string,
    userInfo: string,
    subtype?: string,
  ): Observable<any> {
    let params = new HttpParams()
      .set('instance_type', instanceType)
      .set('quadkey', tile);
    if (subtype !== undefined && subtype !== '') {
      params = params.set('dataSubType', subtype);
    }

    return this.http.post<any>(
      `${this.getBaseUrl()}/topics/${datatype}/query`,
      {},
      { params, headers: this.userHeaders(userInfo) }
    );
  }
}