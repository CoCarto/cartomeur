import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-import-itineraire',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './import-itineraire.html',
  styleUrls: ['./import-itineraire.scss']
})
export class ImportItineraireComponent {
  @Input() data: any = null;
  @Output() importLayer = new EventEmitter<string>();
  @Input() importedNumLiList: string[] = [];
  @Output() removeLayer = new EventEmitter<string>();
  closed = false;

get uniqueNumLi(): string[] {
  if (!this.data || !Array.isArray(this.data.features)) return [];
  const all: unknown[] = this.data.features.map((f: any) => f?.properties?.num_li);
  const filtered = all.filter((x): x is string => typeof x === 'string');
  return [...new Set(filtered)].sort();
}

  togglePanel() {
    this.closed = !this.closed;
  }

  selectNumLi(num_li: string) {
    this.importLayer.emit(num_li);
  }
}
