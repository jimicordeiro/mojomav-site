/* Out-of-state waitlist configuration (cottage food, Florida only).
   While endpoint is empty, the form falls back to a prefilled email to chocolate@mojomav.com.
   To switch to a Google Form: paste the form's formResponse URL and the four entry ids
   (see WAITLIST_SPEC_v1.md). No other code change is needed. */
window.MOJOMAV_WAITLIST = {
  endpoint: "",            // e.g. "https://docs.google.com/forms/d/e/FORM_ID/formResponse"
  fields: {                // Google Form entry ids
    name:    "",           // e.g. "entry.1111111111"
    email:   "",
    state:   "",
    product: ""
  },
  mailto: "chocolate@mojomav.com"
};
