import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AuditoriaFlotas } from './auditoria-flotas';

describe('AuditoriaFlotas', () => {
  let component: AuditoriaFlotas;
  let fixture: ComponentFixture<AuditoriaFlotas>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuditoriaFlotas],
    }).compileComponents();

    fixture = TestBed.createComponent(AuditoriaFlotas);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
