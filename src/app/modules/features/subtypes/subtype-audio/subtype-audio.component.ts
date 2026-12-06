import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';

@Component({
    selector: 'app-subtype-audio',
    templateUrl: './subtype-audio.component.html',
    styleUrls: ['./subtype-audio.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class SubtypeAudioComponent implements OnInit {
  constructor() {}

  ngOnInit(): void {}
}
