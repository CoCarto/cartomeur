import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PopupOnMapComponent } from './popup-on-map';

describe('PopupOnMap', () => {
  let component: PopupOnMapComponent;
  let fixture: ComponentFixture<PopupOnMapComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PopupOnMapComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PopupOnMapComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
