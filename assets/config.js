/* Substack signup endpoint. */
window.MOJOMAV_SUBSTACK_ACTION = "https://mojomav.substack.com/api/v1/free?nojs=true";

document.querySelectorAll("form.signup").forEach(function (form) {
  form.action = window.MOJOMAV_SUBSTACK_ACTION;
  form.method = "post";
  form.target = "_blank";
});
