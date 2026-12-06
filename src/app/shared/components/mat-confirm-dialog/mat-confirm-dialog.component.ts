import { Component, Inject, ChangeDetectionStrategy } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogClose } from '@angular/material/dialog';
import { MatButton } from '@angular/material/button';
@Component({
    selector: 'app-mat-confirm-dialog',
    templateUrl: './mat-confirm-dialog.component.html',
    styleUrls: ['./mat-confirm-dialog.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [MatButton, MatDialogClose]
})

export class MatConfirmDialogComponent {
  constructor (@Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<MatConfirmDialogComponent>
  ) {

  }

  confirmDialog () {
    this.dialogRef.close(true)
  }

  closeDialog () {
    this.dialogRef.close(false)
  }
}
