import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';

import { Commercials } from '../../../../../../mocks/mock-commercial-option';
import { Option } from '../../../../shared/interfaces/Option';
import { Geolimits } from '../../../../../../mocks/mock-geolimit-option';
import { AppServiceService } from '../appService/app-service.service';
import { Router } from '@angular/router';
import { KeycloakClientAutheService } from '@core/guards/keycloak-client-auth.service';
import { ToastrService } from 'ngx-toastr';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { MatCard, MatCardTitle } from '@angular/material/card';
import { MatLabel, MatFormField, MatError, MatHint } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { CustomMatMultiselectComponent } from '../../../../shared/components/custom-mat-multiselect/custom-mat-multiselect.component';
import { MatButton } from '@angular/material/button';


@Component({
    selector: 'app-business-information',
    templateUrl: './business-information.component.html',
    styleUrls: ['./business-information.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [MatCard, MatCardTitle, FormsModule, ReactiveFormsModule, MatLabel, MatFormField, MatInput, MatError, MatHint, CustomMatMultiselectComponent, MatButton]
})
export class BusinessInformationComponent implements OnInit {

  public commercialOptions: any[] = Commercials;
  public geolimitOptions: any[] = Geolimits;
  currentGeoLimitOptionsSelected: any;
  selectdeselectAllLabelCommercialOptions: string = '';
  selectdeselectAllLabelGeolimitOptions: string = '';
  currentCommercialOptionsSelected: any;
  refCommercialSelectedOption: Option[] = Commercials;
  refGeolimitSelectedOption: Option[] = Geolimits;

  formGroup!: FormGroup;
  titleAlert: string = 'This field is required';
  formData: any;
  currentUserId = '';
  formulaireCaption: string = '';

  constructor(private formBuilder: FormBuilder,
    private appService: AppServiceService,
    private router: Router,
    private toastr: ToastrService,
    private ngxUiLoader: NgxUiLoaderService,
    private auth: KeycloakClientAutheService) { }

  async ngOnInit() {
    this.ngxUiLoader.start();
    this.currentUserId = await this.auth.getUserId();
    this.createForm();

    this.appService.getBusinessInfoById(this.currentUserId).subscribe((data: any) => {
      if (data != null) {
        this.geolimitOptions = data['preferredLicense']['geolimits'];
        this.commercialOptions = data['preferredLicense']['commercials'];

        const geoLimitOptionsSelected = this.refGeolimitSelectedOption
          .filter(option => this.geolimitOptions.some((geolimit: string) => option.label === String(geolimit)));
        const commercialOptionsSelected = this.refCommercialSelectedOption
          .filter(option => this.commercialOptions.some((commercial: string) => option.label === String(commercial)));

        this.currentGeoLimitOptionsSelected = geoLimitOptionsSelected;
        this.currentCommercialOptionsSelected = commercialOptionsSelected;
        this.selectdeselectAllLabelGeolimitOptions = geoLimitOptionsSelected.length === this.refGeolimitSelectedOption.length ? 'Deselect all' : 'Select all';
        this.selectdeselectAllLabelCommercialOptions = commercialOptionsSelected.length === this.refCommercialSelectedOption.length ? 'Deselect all' : 'Select all';

        this.formData = data;
        this.formulaireCaption = 'Update';
        this.formGroup.patchValue({
          streetNumber: data.address?.streetNumber,
          street: data.address?.street,
          city: data.address?.city,
          postalCode: data.address?.postalCode
        });
      } else {
        this.formulaireCaption = 'Save';
      }
      this.ngxUiLoader.stop();
    });
  }

  createForm() {
    this.formGroup = this.formBuilder.group({
      userId: [null, [Validators.required]],
      streetNumber: [null, [Validators.required]],
      street: [null, [Validators.required]],
      city: [null, Validators.required],
      postalCode: [
        null,
        Validators.compose([
          Validators.required,
          Validators.minLength(5),
          Validators.maxLength(5)
        ])
      ],
      geolimit: [null, [Validators.required]],
      commercial: [null, [Validators.required]]
    });
    this.formGroup.controls['userId'].setValue(this.currentUserId);
  }

  onSubmit(formData: any) {
    const businessInfosData: {
      user_id: string;
      address: {
        addressID: string;
        streetNumber: string;
        street: string;
        city: string;
        postalCode: string;
      };
      preferredLicense: {
        preferredLicenseId: string;
        commercials: string[];
        geolimits: string[];
      };
    } = {
      user_id: this.currentUserId,
      address: {
        addressID: this.currentUserId,
        streetNumber: formData.streetNumber,
        street: formData.street,
        city: formData.city,
        postalCode: formData.postalCode
      },
      preferredLicense: {
        preferredLicenseId: this.currentUserId,
        commercials: [],
        geolimits: []
      }
    };

    formData.commercial.forEach((element: Option) => {
      businessInfosData.preferredLicense.commercials.push(element.label);
    });
    formData.geolimit.forEach((element: Option) => {
      businessInfosData.preferredLicense.geolimits.push(element.label);
    });

    this.appService.addBusinessInfo(businessInfosData).subscribe(() => {
      this.toastr.success('Saved Successfully ');
      this.router.navigateByUrl('/home');
    });

    this.formData = formData;
  }

  closeform() {
    this.router.navigateByUrl('/home');
  }
}