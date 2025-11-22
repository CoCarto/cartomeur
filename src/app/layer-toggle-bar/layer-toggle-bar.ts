// layer-toggle-bar.ts
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common'; // ✅ à importer


@Component({
  selector: 'app-layer-toggle-bar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './layer-toggle-bar.html',
  styleUrl: './layer-toggle-bar.scss'
})
export class LayerToggleBarComponent {
  @Input() visibility!: { [key: string]: boolean };
  @Output() toggle = new EventEmitter<string>();

  get layerKeys(): string[] {
    return Object.keys(this.visibility);
  }

  toggleLayer(layer: string) {
    this.toggle.emit(layer);
  }
}
