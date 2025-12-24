const express = require('express');
const adminRouter = require('./routes/admin');
const commonRouter = require('./routes/common_api');
const videoRouter = require('./routes/video');
const courseRouter = require('./routes/course_api');
const studentRoutes = require("./routes/student");

const app = express();
app.use(express.json());

// Routes
app.use('/video', videoRouter);
app.use('/admin', adminRouter);
app.use('/auth', commonRouter);
app.use('/courses', courseRouter);
app.use('/student', studentRoutes);

// Start server
app.listen(4000, 'localhost', () => {
  console.log("Server is listening at port 4000");
});
