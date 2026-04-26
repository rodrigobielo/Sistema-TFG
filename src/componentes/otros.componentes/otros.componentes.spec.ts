import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OtrosComponentes } from './otros.componentes';

describe('OtrosComponentes', () => {
  let component: OtrosComponentes;
  let fixture: ComponentFixture<OtrosComponentes>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OtrosComponentes]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OtrosComponentes);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
