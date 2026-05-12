const express = require('express')
const authRouter = require('./auth.Router')
const blogRouter = require('./blog.Router')
const categoryRouter = require('./category.Router')
const userRouter = require('./user.Router')
const router = express.Router()

router.use('/auth', authRouter)
router.use('/users', userRouter)
router.use('/', blogRouter)
router.use('/categories', categoryRouter)

module.exports = router