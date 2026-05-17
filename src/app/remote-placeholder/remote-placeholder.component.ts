import { Component } from '@angular/core';

@Component({
  selector: 'app-remote-placeholder',
  standalone: true,
  host: { ngSkipHydration: 'true' },
  template: `<div class="__remote__"></div>`,
})
export class RemotePlaceholder {}
