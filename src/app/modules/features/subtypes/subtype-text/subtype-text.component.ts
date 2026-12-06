import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';

@Component({
    selector: 'app-subtype-text',
    templateUrl: './subtype-text.component.html',
    styleUrls: ['./subtype-text.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class SubtypeTextComponent implements OnInit {
  constructor () {}

  ngOnInit (): void {}
}
