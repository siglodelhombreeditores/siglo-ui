export const addressSelectors = {
  container: '.js-address-form',
  form: '.js-form-address, form.address-form', // TODO eliminar form.address-form cuando libreriasiglo.com cambie a .js-form-address
  country: '.js-country',
  state: 'select[name="id_state"]',
  phoneMobile: 'input[name="phone_mobile"]',
  phone: 'input[name="phone"]',
};