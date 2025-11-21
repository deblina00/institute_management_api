// app/docs/swagger.js
const swaggerJSDoc = require("swagger-jsdoc");

const servers = [
  {
    url: process.env.BASE_URL
      ? `${process.env.BASE_URL}/api`
      : "http://localhost:5000/api",
    description: "Local Server",
  },
];

const swaggerDefinition = {
  openapi: "3.0.0",
  info: {
    title: "Institute Management System API",
    version: "1.0.0",
    description:
      "REST API documentation for Institute Management System made using Node.js + Express + MongoDB",
  },
  servers,
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description:
          "JWT Authorization header using the Bearer scheme. Example: `Bearer <token>`",
      },
    },
    schemas: {
      // ✅ Generic API Response
      ApiResponse: {
        type: "object",
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          data: {},
        },
      },

      // ===================== AUTH =====================
      SignupBody: {
        type: "object",
        required: ["name", "email", "password", "role"],
        properties: {
          name: { type: "string", example: "John Doe" },
          email: { type: "string", example: "teacher1@yopmail.com" },
          password: { type: "string", example: "Teacher@123" },
          role: { type: "string", enum: ["teacher", "student"] },
        },
      },
      LoginBody: {
        type: "object",
        required: ["email", "password"],
        properties: {
          email: { type: "string", example: "teacher1@yopmail.com" },
          password: { type: "string", example: "Teacher@123" },
        },
      },
      VerifyEmailResponse: {
        type: "object",
        properties: {
          verified: { type: "boolean", example: true },
          email: { type: "string" },
          role: { type: "string" },
          token: { type: "string", description: "JWT Token (can be used for login)" },
        },
      },

      // ===================== USER =====================
      UserProfile: {
        type: "object",
        properties: {
          _id: { type: "string" },
          name: { type: "string" },
          email: { type: "string" },
          role: { type: "string", enum: ["admin", "teacher", "student"] },
          isEmailVerified: { type: "boolean" },
          profile: {
            type: "object",
            properties: {
              avatarUrl: { type: "string" },
              phone: { type: "string" },
              address: { type: "string" },
            },
          },
        },
      },
      UpdateProfileBody: {
        type: "object",
        properties: {
          phone: { type: "string", example: "+91-9876543210" },
          address: { type: "string", example: "Kolkata, India" },
        },
      },

      // ===================== COURSES =====================
      CreateCourseBody: {
        type: "object",
        required: ["name", "fees"],
        properties: {
          name: { type: "string", example: "Full Stack Web Development" },
          description: { type: "string", example: "MERN Stack Course" },
          duration: { type: "number", example: 12 },
          fees: { type: "number", example: 15000 },
        },
      },

      // ===================== BATCHES =====================
      CreateBatchBody: {
        type: "object",
        required: ["courseId", "name"],
        properties: {
          courseId: { type: "string", example: "675f0da54626235e0f66c541" },
          name: { type: "string", example: "FSJS-Jan-2025" },
          startDate: { type: "string", example: "2025-01-10" },
          endDate: { type: "string", example: "2025-04-10" },
          teacherId: { type: "string", example: "675f0da54626235e0f66d555" },
        },
      },

      // ===================== ENROLLMENT =====================
      EnrollBody: {
        type: "object",
        required: ["courseId"],
        properties: {
          courseId: { type: "string" },
          batchId: { type: "string" },
        },
      },

      // ===================== ATTENDANCE =====================
      MarkAttendanceBody: {
        type: "object",
        required: ["batchId", "date", "records"],
        properties: {
          batchId: { type: "string" },
          date: { type: "string", example: "2025-02-15" },
          records: {
            type: "array",
            items: {
              type: "object",
              properties: {
                studentId: { type: "string" },
                present: { type: "boolean" },
              },
            },
          },
        },
      },

      // ===================== EXAMS =====================
      CreateExamBody: {
        type: "object",
        required: ["batchId", "name", "date", "totalMarks"],
        properties: {
          batchId: { type: "string" },
          name: { type: "string", example: "Mid-Term Exam" },
          date: { type: "string", example: "2025-03-01" },
          duration: { type: "number", example: 120 },
          totalMarks: { type: "number", example: 100 },
        },
      },
      AssignMarksBody: {
        type: "array",
        items: {
          type: "object",
          properties: {
            studentId: { type: "string" },
            marksObtained: { type: "number" },
          },
        },
      },
    },
  },
  tags: [
    { name: "Auth", description: "Signup, Email Verification, Login, Logout" },
    { name: "Users", description: "Profile and user management" },
    { name: "Courses", description: "Course CRUD operations" },
    { name: "Batches", description: "Batch scheduling and assignment" },
    { name: "Enrollments", description: "Student course/batch enrollment" },
    { name: "Attendance", description: "Attendance APIs" },
    { name: "Exams", description: "Exam creation, marks, results" },
    { name: "Reports", description: "Course, Batch, and Student reports" },
  ],
};

// Swagger Options
const options = {
  definition: swaggerDefinition,
  apis: ["./app/routes/*.js"], // Scans all route files for JSDoc comments
};

// Export Swagger Spec
const swaggerSpec = swaggerJSDoc(options);
module.exports = swaggerSpec;
