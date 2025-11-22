import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ImportItineraireComponent } from './import-itineraire';

describe('ImportItineraire', () => {
  let component: ImportItineraireComponent;
  let fixture: ComponentFixture<ImportItineraireComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ImportItineraireComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ImportItineraireComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
