const express = require('express');
const CreditCard = require('../models/Card');
const { protect } = require('../middleware/auth');
const router = express.Router();

/**
 * Store a tokenized card.
 *
 * `cardToken` must come from a payment processor (Stripe and the like).
 * Raw card numbers and security codes must never be sent here or stored.
 *
 * The owner is taken from the verified token, never from the request body,
 * so a client cannot attach a card to another user's account.
 */
router.post('/store', protect, async (req, res) => {
  const { cardToken } = req.body || {};

  if (typeof cardToken !== 'string' || cardToken.trim() === '') {
    return res.status(400).json({ message: 'A cardToken is required' });
  }

  try {
    const newCard = new CreditCard({
      userId: req.user._id,
      cardToken: cardToken.trim(),
    });

    await newCard.save();
    res.status(201).json({ message: 'Credit card information stored successfully' });
  } catch (error) {
    console.error('Store card error:', error);
    res.status(500).json({ message: 'Server error while storing the card' });
  }
});

/**
 * List the signed-in user's stored cards.
 *
 * This used to be GET /:userId, which let anyone read another user's card
 * records just by knowing their id. The id now comes from the token.
 */
router.get('/', protect, async (req, res) => {
  try {
    const cards = await CreditCard.find({ userId: req.user._id });
    res.status(200).json(cards);
  } catch (error) {
    console.error('Fetch cards error:', error);
    res.status(500).json({ message: 'Server error while fetching cards' });
  }
});

module.exports = router;
