import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'tr-eye-icon',
  imports: [],
  templateUrl: './eye-icon.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EyeIcon {
  readonly open = input<boolean>();
}
