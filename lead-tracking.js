/* Track only confirmed submissions from our embedded contact form.
 * No contact-field values or other personal data are sent to Google Analytics.
 */
(() => {
  const contactFormId = '3d92aefc-2eeb-4910-9014-61fb46ca2239';
  const recorded = new Set();
  window.addEventListener('hs-form-event:on-submission:success', (event) => {
    const detail = event.detail;
    if (!detail || detail.formId !== contactFormId || typeof window.gtag !== 'function') return;
    const instance = detail.instanceId || contactFormId;
    if (recorded.has(instance)) return;
    recorded.add(instance);
    window.gtag('event', 'generate_lead', {lead_source: 'website_contact_form'});
  });
})();
