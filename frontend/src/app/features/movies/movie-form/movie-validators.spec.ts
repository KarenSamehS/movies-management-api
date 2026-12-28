import { FormControl } from '@angular/forms';
import { integer, notBlank, notInFuture } from './movie-validators';

describe('movie validators', () => {
  it('notBlank rejects text that is only spaces', () => {
    expect(notBlank(new FormControl('   '))).toEqual({ blank: true });
    expect(notBlank(new FormControl('Drama'))).toBeNull();
    expect(notBlank(new FormControl(''))).toBeNull(); // empty is the job of Validators.required
  });

  it('integer rejects decimals', () => {
    expect(integer(new FormControl(2014.5))).toEqual({ integer: true });
    expect(integer(new FormControl(2014))).toBeNull();
    expect(integer(new FormControl(null))).toBeNull();
  });

  it('notInFuture rejects years after this year', () => {
    const thisYear = new Date().getFullYear();
    expect(notInFuture(new FormControl(thisYear))).toBeNull();
    expect(notInFuture(new FormControl(thisYear + 1))).toEqual({ future: { max: thisYear } });
  });
});
