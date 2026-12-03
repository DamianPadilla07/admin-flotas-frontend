import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TallerGestion } from './taller-gestion';

describe('TallerGestion', () => {
  let component: TallerGestion;
  let fixture: ComponentFixture<TallerGestion>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TallerGestion],
    }).compileComponents();

    fixture = TestBed.createComponent(TallerGestion);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
