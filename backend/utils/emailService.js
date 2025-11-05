const nodemailer = require('nodemailer');
const { path } = require('pdfkit');

const transporter = nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

const sendEmail = async (to, subject, html) => {
    try {
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to,
            subject,
            html,
        };

        await transporter.sendMail(mailOptions);
        console.log(`Email sent to ${to}`);
        return true;

    } catch (error) {
        console.error('Error sending email:', error);
        throw error;
    }
};

const sendAppointmentConfirmation = async (appointment, visitor, host) => {
    const html = `
        <h2>Appointment Confirmation</h2>
        <p>Dear ${visitor.name},</p>
        <p>Your appointment has been scheduled:</p>
        <ul>
            <li><strong>Date:</strong> ${new Date(appointment.appointmentDate).toLocaleDateString()}</li>
      <li><strong>Time:</strong> ${appointment.appointmentTime}</li>
      <li><strong>Host:</strong> ${host.name}</li>
      <li><strong>Location:</strong> ${appointment.location}</li>
      <li><strong>Purpose:</strong> ${appointment.purpose}</li>
    </ul>
    <p>Please arrive 10 minutes early for check-in.</p>
  `;

  return await sendEmail(visitor.email, 'Appointment Confirmation', html);
};

const sendPassDetails  = async (pass, visitor, pdfPath) => {
    const html = `
        <h2>Your Visitor Pass</h2>
    <p>Dear ${visitor.name},</p>
    <p>Your visitor pass has been issued:</p>
    <ul>
      <li><strong>Pass Number:</strong> ${pass.passNumber}</li>
      <li><strong>Valid From:</strong> ${new Date(pass.validFrom).toLocaleString()}</li>
      <li><strong>Valid Until:</strong> ${new Date(pass.validUntil).toLocaleString()}</li>
    </ul>
    <p>Please find your visitor pass attached. Show this at the entrance.</p>
  `;

    try {
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: visitor.email,
            subject: 'Your Visitor Pass Details',
            html,
            attachments: pdfPath ? [{
                filename: `Visitor_Pass_${pass.passNumber}.pdf`,
                path: pdfPath,
            }] : [],
        };

        await transporter.sendMail(mailOptions);
        return true;
    } catch (error) {
        console.error('Error sending pass details email:', error);
       return false;
    }
};

module.exports = {
    sendEmail,
    sendAppointmentConfirmation,
    sendPassDetails,
};