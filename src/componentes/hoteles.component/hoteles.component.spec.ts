import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HotelesComponent } from './hoteles.component';

describe('HotelesComponent', () => {
  let component: HotelesComponent;
  let fixture: ComponentFixture<HotelesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HotelesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HotelesComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
