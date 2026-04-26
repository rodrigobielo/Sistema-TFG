import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NotifiacionesComponent } from './notifiaciones.component';

describe('NotifiacionesComponent', () => {
  let component: NotifiacionesComponent;
  let fixture: ComponentFixture<NotifiacionesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotifiacionesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NotifiacionesComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
