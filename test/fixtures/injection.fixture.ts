import 'reflect-metadata';
import { Injectable } from '@nestjs/common';

@Injectable()
export class Dependency {}

@Injectable()
export class Consumer {
  constructor(readonly dependency: Dependency) {}
}
