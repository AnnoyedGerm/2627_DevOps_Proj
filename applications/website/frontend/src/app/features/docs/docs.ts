import { Component } from '@angular/core';
import { Categories } from '../home/categories/categories';

@Component({
  imports: [Categories],
  selector: 'app-docs',
  styleUrl: './docs.css',
  templateUrl: './docs.html',
})
export class Docs {}
