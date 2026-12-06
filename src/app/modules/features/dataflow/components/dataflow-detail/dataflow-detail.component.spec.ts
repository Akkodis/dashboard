import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import { BreadcrumbService } from 'xng-breadcrumb';
import { of } from 'rxjs';

import { DataStoreService } from 'app/modules/features/datastore/services/datastore.service';
import { KeycloakClientAutheService } from '@core/guards/keycloak-client-auth.service';
import { DataflowDetailComponent } from './dataflow-detail.component';

describe('DataflowDetailComponent', () => {
  let component: DataflowDetailComponent;
  let fixture: ComponentFixture<DataflowDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
    imports: [DataflowDetailComponent],
    providers: [
        {
            provide: ActivatedRoute,
            useValue: {
                snapshot: { paramMap: convertToParamMap({}) },
                paramMap: of(convertToParamMap({}))
            }
        },
        {
            provide: DataStoreService,
            useValue: {
                getDataFlowById: () => of({
                    dataFlowId: 1,
                    dataInfo: { dataFormat: 'json', dataSampleRate: 1, dataflowDirection: 'uplink' },
                    dataSourceInfo: {
                        sourceId: 1,
                        sourceLocationInfo: { locationCountry: 'FR', locationQuadkey: 0 },
                        sourceType: 'camera',
                        timeLastUpdate: 0,
                        timeRegistration: 0,
                        timeStratumLevel: 0,
                        timeZone: 0
                    },
                    dataTypeInfo: { dataSubType: 'cits', dataType: 'cits' },
                    licenseInfo: { licenseGeolimit: 'EU', licenseType: 'open' }
                }),
                getDeployedInstances: () => of([])
            }
        },
        {
            provide: KeycloakClientAutheService,
            useValue: {
                getUserId: () => Promise.resolve('test-user'),
                getUserName: () => 'test-user'
            }
        },
        { provide: MatDialog, useValue: { open: () => ({ afterClosed: () => of(null) }) } },
        { provide: ToastrService, useValue: { success: () => { } } },
        { provide: BreadcrumbService, useValue: { set: () => { } } }
    ],
    schemas: [NO_ERRORS_SCHEMA]
}).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DataflowDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});