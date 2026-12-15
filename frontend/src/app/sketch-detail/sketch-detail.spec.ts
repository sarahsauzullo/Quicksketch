import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SketchDetail } from './sketch-detail';

describe('SketchDetail', () => {
  let component: SketchDetail;
  let fixture: ComponentFixture<SketchDetail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SketchDetail],
    }).compileComponents();

    fixture = TestBed.createComponent(SketchDetail);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
