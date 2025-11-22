// popup-on-map.ts
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-popup-on-map',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './popup-on-map.html',
  styleUrl: './popup-on-map.scss'
})
export class PopupOnMapComponent {
  @Input() x: number = 0;
  @Input() y: number = 0;
  @Input() title: string = '';
  @Input() content1: string = '';
  @Input() content2: string | null = null;
  @Output() closed = new EventEmitter<void>();

  activeTab: 'tab1' | 'tab2' = 'tab1';

  onClose() {
    this.closed.emit();
  }

  selectTab(tab: 'tab1' | 'tab2') {
    this.activeTab = tab;
  }
}