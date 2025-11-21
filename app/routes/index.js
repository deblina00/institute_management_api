const router = require('express').Router();

router.use('/auth', require('./authRoutes'));
router.use('/users', require('./usersRoutes'));
router.use('/courses', require('./coursesRoutes'));
router.use('/batches', require('./batchesRoutes'));
router.use('/enrollments', require('./enrollmentsRoutes'));
router.use('/attendance', require('./attendanceRoutes'));
router.use('/exams', require('./examsRoutes'));
router.use('/reports', require('./reportsRoutes'));

module.exports = router;
