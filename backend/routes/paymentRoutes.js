const express = require('express')
const { getPayments, createPayment, deletePayment } = require('../controllers/paymentController')
const { protect } = require('../middleware/authMiddleware')

const router = express.Router()
router.use(protect)
router.route('/').get(getPayments).post(createPayment)
router.route('/:id').delete(deletePayment)

module.exports = router