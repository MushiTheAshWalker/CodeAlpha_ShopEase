// Payment methods. To add online payment later (e.g. a card or mobile-wallet
// gateway), add an entry here and handle its confirmation callback.
const methods = {
  cod: { label: 'Cash on Delivery', initialStatus: 'pending' },
};

module.exports = { methods };
