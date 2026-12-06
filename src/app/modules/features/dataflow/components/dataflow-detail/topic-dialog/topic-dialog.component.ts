import { DataStoreService } from 'app/modules/features/datastore/services/datastore.service';
import { Component, Inject, Input, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialog, MatDialogModule } from '@angular/material/dialog';
import { Observable, of } from 'rxjs';
import { Clipboard } from '@angular/cdk/clipboard';
import { TopicDetailComponent } from 'app/modules/features/topic-detail/topic-detail.component';
import { Router } from '@angular/router';
import { MatCheckboxChange, MatCheckboxModule } from '@angular/material/checkbox';
import { NavigationService } from '@core/services/navigation.service';
import { KeycloakClientAutheService } from '@core/guards/keycloak-client-auth.service';
import { DialogService } from '@core/services/dialog.service';
import { ToastrService } from 'ngx-toastr';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-topic-dialog',
  templateUrl: './topic-dialog.component.html',
  styleUrls: ['./topic-dialog.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    CommonModule,
    MatCardModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatCheckboxModule
  ]
})
export class TopicDialogComponent implements OnInit {
  topicData$: Observable<any>;
  isAllChecked: boolean;
  @Input() topicDialogInModale = true;
  topicData: any[];
  selectedTopics: any[] = [];
  xUserInfo: string = '';

  constructor (
    public dialogRef: MatDialogRef<TopicDialogComponent>,
    private dataStoreService: DataStoreService,
    private navigation: NavigationService,
    private keycloakClientAutheService: KeycloakClientAutheService,
    private dialogService: DialogService,
    private ngxUiLoader: NgxUiLoaderService,
    private toastr: ToastrService,
    private clipboard: Clipboard,
    private route: Router,
    private dialog: MatDialog,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
  }

  ngOnInit (): void {
    // extract user ID safely during initialization when auth is ready
    this.xUserInfo = this.keycloakClientAutheService?.['auth']?.['_userProfile']?.['id'] || '';

    this.ngxUiLoader.start();
    this.topicData$ = this.dataStoreService.getAllTopics(this.xUserInfo);
    this.topicData$.subscribe(data => {
      this.topicData = data;
      this.ngxUiLoader.stop();
    }, error => {
      this.ngxUiLoader.stop();
    });
  }

  copy (text: string) {
    this.clipboard.copy(text);
  }

  delete (text: any, X_Userinfo: string) {
    this.dialogService.openConfirmDialog('Confirm delete topic  ' + text, '')
      .afterClosed().subscribe(resp => {
        if (resp) {
          this.dataStoreService.deleteTopic(text, X_Userinfo).subscribe(resp => {
          })
          const topicIndex = this.topicData.indexOf(text)
          this.topicData.splice(topicIndex, 1);
          this.topicData$ = of(this.topicData);
          this.toastr.success(' Topic deleted successfully.')
        }
      })
  }

  deleteSelected () {
    this.dialogService.openConfirmDialog('Confirm delete All selected topic  ', '')
      .afterClosed().subscribe(resp => {
        if (resp) {
          this.selectedTopics.forEach(tp => {
            this.dataStoreService.deleteTopic(tp, this.xUserInfo).subscribe(resp => {
            })
            const topicIndex = this.topicData.indexOf(tp);
            this.topicData.splice(topicIndex, 1);
          })
          this.topicData$ = of(this.topicData);
          this.toastr.success(' Selected topics deleted successfully.')
        }
      })
  }

  checkUncheckAll () {
    this.isAllChecked = !this.isAllChecked;
  }

  detailTopic (data: any) {
    this.openModal(0, data, TopicDetailComponent)
  }

  monitoring (topic: any) {
    this.dialog.closeAll()
    this.route.navigate(['/monitoring', topic])
  }

  openModal (code: any, title: any, component: any) {
    const _popup = this.dialog.open(component, {
      width: '40%',
      enterAnimationDuration: '500ms',
      exitAnimationDuration: '500ms',
      data: {
        title: title,
        code: code
      }
    });
    _popup.afterClosed().subscribe(item => {
      this.loadTopic(item)
    })
  }

  loadTopic (item: any) {

  }

  toggle (topic: any, event: MatCheckboxChange) {
    if (event.checked) {
      this.selectedTopics.push(topic);
    } else {
      const index = this.selectedTopics.indexOf(topic);
      if (index >= 0) {
        this.selectedTopics.splice(index, 1);
      }
    }
  }

  exists (topic: any) {
    return this.selectedTopics.indexOf(topic) > -1;
  };

  isIndeterminate () {
    return (this.selectedTopics.length > 0 && !this.isChecked());
  };

  isChecked () {
    if (this.topicData) {
      return this.selectedTopics.length === this.topicData.length;
    }
    return null;
  };

  toggleAll (event: MatCheckboxChange) {
    if (event.checked) {
      this.topicData.forEach((topic: any) => {
        this.selectedTopics.push(topic)
      });
    } else {
      this.selectedTopics.length = 0;
    }
  }

  trackByTopic(index: number, topic: any): any {
    return topic;
  }

  cancel () {
    if (this.dialogRef) {
      this.dialogRef.close();
    } else {
      this.navigation.back();
    }
  }
}
