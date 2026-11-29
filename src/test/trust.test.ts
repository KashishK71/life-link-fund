import { describe,it,expect } from 'vitest';
import { isPublicRequest,progressPercent,requestStage,validateReview } from '@/lib/trust';
describe('Trust rules',()=>{
 it('only approved submissions are public',()=>{expect(['pending','rejected','fulfilled'].map(isPublicRequest)).toEqual([false,false,false]);expect(isPublicRequest('approved')).toBe(true);});
 it('rejection requires a reason',()=>{expect(validateReview('rejected','  ')).toBe(false);expect(validateReview('rejected','Missing estimate')).toBe(true);});
 it('information requests require a reason',()=>{expect(validateReview('more_info','')).toBe(false);});
 it('overfunding cannot overflow progress',()=>{expect(progressPercent(150,100)).toBe(100);expect(progressPercent(25,100)).toBe(25);});
 it('shows each request lifecycle step from its latest review action',()=>{
  expect(requestStage('pending')).toBe('submitted');
  expect(requestStage('pending','under_review')).toBe('under_review');
  expect(requestStage('pending','more_info')).toBe('needs_info');
  expect(requestStage('pending','requester_reply')).toBe('under_review');
  expect(requestStage('approved')).toBe('approved');
  expect(requestStage('fulfilled')).toBe('completed');
  expect(requestStage('rejected')).toBe('rejected');
 });
});
