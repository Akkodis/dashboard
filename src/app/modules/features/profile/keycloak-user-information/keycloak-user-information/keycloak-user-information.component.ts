import { Component, Input, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';

import { Router } from '@angular/router';
import { MatCard, MatCardContent } from '@angular/material/card';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';

@Component({
    selector: 'app-keycloak-user-information',
    templateUrl: './keycloak-user-information.component.html',
    styleUrls: ['./keycloak-user-information.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [MatCard, FormsModule, ReactiveFormsModule, MatCardContent, MatFormField, MatLabel, MatInput]
})
export class KeycloakUserInformationComponent implements OnInit {
  @Input() userName!: string;
  @Input() email!: string;
  @Input() firstName!: string;
  @Input() lastName!: string;
  formGroup!: FormGroup;

  hasUnitNumber = false;

  constructor (private fb: FormBuilder) { }

  ngOnInit (): void {
    this.formGroup = this.fb.group({
      email: null,
      userName: null,
      firstName: [null, Validators.required],
      lastName: [null, Validators.required]
    });
  }

  onSubmit () {

  }
}
