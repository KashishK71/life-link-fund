import { describe,it,expect } from 'vitest';
import { isPublicRequest,progressPercent,validateReview } from '@/lib/trust';
describe('Trust rules',()=>{
 it('only approved submissions are public',()=>{expect(['pending','rejected','fulfilled'].map(isPublicRequest)).toEqual([false,false,false]);expect(isPublicRequest('approved')).toBe(true);});
 it('rejection requires a reason',()=>{expect(validateReview('rejected','  ')).toBe(false);expect(validateReview('rejected','Missing estimate')).toBe(true);});
 it('information requests require a reason',()=>{expect(validateReview('more_info','')).toBe(false);});
 it('overfunding cannot overflow progress',()=>{expect(progressPercent(150,100)).toBe(100);expect(progressPercent(25,100)).toBe(25);});
});
