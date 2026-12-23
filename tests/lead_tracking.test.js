const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '..', 'lead-tracking.js'), 'utf8');
const formId = '3d92aefc-2eeb-4910-9014-61fb46ca2239';
function harness() {
  const handlers = new Map();
  const calls = [];
  const window = {
    addEventListener: (name, callback) => handlers.set(name, callback),
    gtag: (...args) => calls.push(args)
  };
  vm.runInNewContext(source, {window});
  return {calls, emit: (name, detail) => handlers.get(name)?.({detail})};
}
test('confirmed submission records exactly one lead per form instance', () => {
  const {calls, emit} = harness();
  const detail = {formId, instanceId: 'test-instance', email: 'never-collect@example.invalid'};
  emit('hs-form-event:on-submission:success', detail);
  emit('hs-form-event:on-submission:success', detail);
  assert.equal(calls.length, 1);
  assert.equal(calls[0][0], 'event');
  assert.equal(calls[0][1], 'generate_lead');
  assert.equal(JSON.stringify(calls[0][2]), '{"lead_source":"website_contact_form"}');
});
test('wrong form, missing detail and unsuccessful submissions never count', () => {
  const {calls, emit} = harness();
  emit('hs-form-event:on-ready', {formId});
  emit('hs-form-event:on-submission:failed', {formId});
  emit('hs-form-event:on-submission:success', {formId: 'some-other-form'});
  emit('hs-form-event:on-submission:success');
  assert.equal(calls.length, 0);
});
