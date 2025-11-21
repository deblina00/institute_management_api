module.exports.verifyEmailHtml = (name, link) => `
  <div style="font-family:sans-serif;max-width:600px;margin:auto;padding:20px;border:1px solid #eee;border-radius:10px;">
    <h2>Welcome, ${name}!</h2>
    <p>Thank you for signing up. Please verify your email by clicking the button below:</p>
    <a href="${link}" target="_blank"
      style="display:inline-block;padding:10px 20px;margin:20px 0;
             background:#4CAF50;color:#fff;text-decoration:none;
             border-radius:5px;font-weight:bold;">Verify My Email</a>
    <p>If the button doesn’t work, copy and paste this link into your browser:</p>
    <p><a href="${link}" target="_blank">${link}</a></p>
    <hr/>
    <p style="font-size:12px;color:#999;">If you didn’t request this, you can safely ignore this email.</p>
  </div>
`;

module.exports.studentReportHtml = ({
  student,
  attendancePct,
  avgMarks,
  examsTable,
}) => `
  <div>
    <h2>Student Performance Report</h2>
    <p><strong>Name:</strong> ${student.name}</p>
    <p><strong>Email:</strong> ${student.email}</p>
    <p><strong>Attendance:</strong> ${attendancePct.toFixed(2)}%</p>
    <p><strong>Average Marks:</strong> ${avgMarks.toFixed(2)}</p>
    <h3>Exam-wise Breakdown</h3>
    ${examsTable}
  </div>
`;
