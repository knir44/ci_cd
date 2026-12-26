import { splitBill } from './calc.js';

const form = document.querySelector('#bill-form');
const result = document.querySelector('#result');
const { currency } = result.dataset;

function render() {
  const { amount, tip, people } = form.elements;
  try {
    const { total, perPerson } = splitBill(amount.valueAsNumber, tip.valueAsNumber, people.valueAsNumber);
    result.textContent = `סה"כ: ${total.toFixed(2)} ${currency}\nלכל אחד: ${perPerson.toFixed(2)} ${currency}`;
  } catch (error) {
    result.textContent = error.message;
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  render();
});

render();
