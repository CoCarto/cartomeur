import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LayerToggleBarComponent } from './layer-toggle-bar';

describe('LayerToggleBar', () => {
  let component: LayerToggleBarComponent;
  let fixture: ComponentFixture<LayerToggleBarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LayerToggleBarComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LayerToggleBarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
