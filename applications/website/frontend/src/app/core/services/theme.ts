import { Service, signal } from '@angular/core';

@Service()
export class Theme {
  private readonly _darkMode = signal<boolean>(true);
  readonly darkMode = this._darkMode.asReadonly();

  toggleTheme(): void{
    this._darkMode.update(value => !value)
  }
}
