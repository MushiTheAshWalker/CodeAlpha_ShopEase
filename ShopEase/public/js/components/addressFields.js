// Division / district / area fields, shared by checkout and the account page.
import { html, put, $ } from './ui.js';

export const addressFields = (locations, value = {}) => html`
  <label>Division<select name="division" required><option value="">Choose…</option>
    ${Object.keys(locations).map((d) => html`<option ${d === value.division && 'selected'}>${d}</option>`)}</select></label>
  <label>District<select name="district" required><option value="">Choose…</option>
    ${(locations[value.division] || []).map((d) => html`<option ${d === value.district && 'selected'}>${d}</option>`)}</select></label>
  <label class="wide">Area<input name="area" maxlength="100" required value="${value.area}"></label>
  <label class="wide">Full address<input name="address" maxlength="255" required value="${value.address}"></label>`;

export function linkDistricts(form, locations) {
  $('[name="division"]', form).addEventListener('change', (event) => {
    put($('[name="district"]', form), html`<option value="">Choose…</option>${(locations[event.target.value] || []).map((d) => html`<option>${d}</option>`)}`);
  });
}
