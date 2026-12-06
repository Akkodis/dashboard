import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { KeycloakClientAuthGuard } from '@core/guards/keycloak-client-auth.guard';
import { NotFoundComponent } from '@core/components/not-found/not-found.component';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
    data: { title: 'home', breadcrumb: 'Home' }
  },
  {
    path: 'home',
    loadComponent: () => import('./modules/features/home/home.component').then(m => m.HomeComponent),
    data:
      {
        title: '',
        breadcrumb: ''
      }
  },
  {
    path: 'datacatalogue',
    loadComponent: () => import('./modules/features/datastore/datastore.component').then(m => m.DatastoreComponent),
    canActivate: [KeycloakClientAuthGuard],
    data:
    {
      title: 'datacatalogue',
      breadcrumb: 'Data catalogue'
    }
  },
  {
    path: 'tile/:tile',
    loadComponent: () => import('./modules/features/datatype-detail/datatype-detail.component').then(m => m.DatatypeDetailComponent),
    canActivate: [KeycloakClientAuthGuard],
    data:
    {
      title: 'datatype',
      breadcrumb: [
        { label: 'Home', url: '/home' },
        { label: 'Data catalogue', url: '/datacatalogue' },
        { label: 'Datatype', url: '' }
      ]
    }
  },
  {
    path: 'monitoring',
    loadComponent: () => import('./modules/features/monitoring/monitoring.component').then(m => m.MonitoringComponent),
    canActivate: [KeycloakClientAuthGuard],
    data:
    {
      title: 'monitoring',
      breadcrumb: [
        { label: 'Home', url: '/home' },
        { label: 'Monitoring', url: '' },
        { label: 'TopicMonitoring', url: '/topic/:topic' },
      ]
    },
    children: [
      { path: 'topic/:id', loadComponent: () => import('./modules/features/monitoring/monitoring.component').then(m => m.MonitoringComponent) }
    ]
  },
  {
    path: 'monitoring/:id',
    loadComponent: () => import('./modules/features/monitoring/monitoring.component').then(m => m.MonitoringComponent),
    canActivate: [KeycloakClientAuthGuard],
    data:
    {
      title: 'monitoring',
      breadcrumb: [
        { label: 'Home', url: '/home' },
        { label: 'Monitoring', url: '' }
      ]
    }
  },
  {
    path: 'manage-subscription',
    loadComponent: () => import('./modules/features/manage-subscription/manage-subscription.component').then(m => m.ManageSubscriptionComponent),
    canActivate: [KeycloakClientAuthGuard],
    data:
    {
      title: 'manage-subscription',
      breadcrumb: [
        { label: 'Home', url: '/home' },
        { label: 'Subscriptions', url: '' }
      ]
    }
  },
  {
    path: 'profile',
    loadComponent: () => import('./modules/features/profile/profile.component').then(m => m.ProfileComponent),
    canActivate: [KeycloakClientAuthGuard],
    children: [
      { path: 'business-info', loadComponent: () => import('./modules/features/profile/business-information/business-information.component').then(m => m.BusinessInformationComponent) }
    ]
  },
  {
    path: 'SubtypeCits',
    loadComponent: () => import('./modules/features/subtypes/subtype-cits/subtype-cits.component').then(m => m.SubtypeCitsComponent),
    canActivate: [KeycloakClientAuthGuard]
  },
  {
    path: 'SubtypeApp',
    loadComponent: () => import('./modules/features/subtypes/subtype-app/subtype-app.component').then(m => m.SubtypeAppComponent),
    canActivate: [KeycloakClientAuthGuard]
  },
  {
    path: 'Subtypeaudio',
    loadComponent: () => import('./modules/features/subtypes/subtype-audio/subtype-audio.component').then(m => m.SubtypeAudioComponent),
    canActivate: [KeycloakClientAuthGuard]
  },
  {
    path: 'Subtypevideo',
    loadComponent: () => import('./modules/features/subtypes/subtype-video/subtype-video.component').then(m => m.SubtypeVideoComponent),
    canActivate: [KeycloakClientAuthGuard]
  },
  {
    path: 'Subtypeimage',
    loadComponent: () => import('./modules/features/subtypes/subtype-image/subtype-image.component').then(m => m.SubtypeImageComponent),
    canActivate: [KeycloakClientAuthGuard]
  },
  {
    path: 'Subtypetext',
    loadComponent: () => import('./modules/features/subtypes/subtype-text/subtype-text.component').then(m => m.SubtypeTextComponent),
    canActivate: [KeycloakClientAuthGuard]
  },
  {
    path: 'tile/:tile/datatype/:datatype',
    loadComponent: () => import('./modules/features/dataflow/components/dataflow.component').then(m => m.DataFlowComponent),
    canActivate: [KeycloakClientAuthGuard],
    data:
    {
      title: 'subtype',
      breadcrumb: [
        { label: 'Home', url: '/home' },
        { label: 'Data catalogue', url: '/datacatalogue' },
        { label: 'Datatype', url: '/tile/:tile' },
        { label: 'Subtype', url: '' }
      ]
    },
    children: [
      { path: 'detail', loadComponent: () => import('./modules/features/dataflow/components/dataflow-detail/dataflow-detail.component').then(m => m.DataflowDetailComponent) }
    ]
  },
  {
    path: 'tile/:tile/datatype/:datatype/dataflow/:subtype/:idMec',
    loadComponent: () => import('./modules/features/dataflow/components/dataflow-subtype/dataflow-subtype.component').then(m => m.DataflowSubtypeComponent),
    canActivate: [KeycloakClientAuthGuard],
    data:
    {
      title: 'dataflow',
      breadcrumb: [
        { label: 'Home', url: '/home' },
        { label: 'Data catalogue', url: '/datacatalogue' },
        { label: 'Datatype', url: '/tile/:tile' },
        { label: 'Subtype', url: '/tile/:tile/datatype/:datatype' },
        { label: 'Dataflow', url: '' }
      ]
    }
  },
  {
    path: 'tile/:tile/datatype/:datatype/dataflow/:subtype/:idMec/detail/:id',
    loadComponent: () => import('./modules/features/dataflow/components/dataflow-detail/dataflow-detail.component').then(m => m.DataflowDetailComponent),
    canActivate: [KeycloakClientAuthGuard],
    data:
    {
      title: 'dataflow-detail',
      breadcrumb: [
        { label: 'Home', url: '/home' },
        { label: 'Data catalogue', url: '/datacatalogue' },
        { label: 'Datatype', url: '/tile/:tile' },
        { label: 'Subtype', url: '/tile/:tile/datatype/:datatype' },
        { label: 'Dataflow', url: '/tile/:tile/datatype/:datatype/dataflow/:subtype/:idMec' },
        { label: 'Dataflow details', url: '' }
      ]
    }
  },
  {
    path: 'topics',
    loadComponent: () => import('./modules/features/topics-list/topics-list.component').then(m => m.TopicsListComponent),
    canActivate: [KeycloakClientAuthGuard]
  },
  {
    path: '**',
    component: NotFoundComponent,
    data: { title: 'not-found', breadcrumb: 'Page not found' }
  }
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, {
      paramsInheritanceStrategy: 'always',
      canceledNavigationResolution: 'computed',
      urlUpdateStrategy: 'deferred'
    })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule { }