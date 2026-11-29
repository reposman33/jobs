import { TestBed } from '@angular/core/testing';
import { strict as assert } from 'node:assert';
import { StorageService } from './StorageService';
import { describe, beforeEach, it } from 'vitest';

describe('Storage', () => {
  let service: StorageService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(StorageService);
  });

  it('should be created', () => {
    assert.ok(service);
  });
});
