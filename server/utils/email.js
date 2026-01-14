const nodemailer = require('nodemailer');

// For development, use ethereal email or configure your own SMTP
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.ethereal.email',
  port: process.env.SMTP_PORT || 587,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

const BASE_URL = process.env.BASE_URL || 'http://localhost:5173';

const sendConfirmationEmail = async (user, token) => {
  const confirmLink = `${BASE_URL}/confirm-email/${token}`;

  const mailOptions = {
    from: 'Best Bosses <info@bestbosses.org>',
    to: user.email,
    subject: 'Confirm Your Best Bosses Registration',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Welcome to Best Bosses!</h2>
        <p>Thanks so much for registering for Best Bosses!</p>
        <p>Please click this link to confirm your registration:</p>
        <p>
          <a href="${confirmLink}" style="display: inline-block; background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
            Confirm your email
          </a>
        </p>
        <p>Thanks so much!</p>
        <p>-The Best Bosses Team</p>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('Confirmation email sent to:', user.email);
  } catch (error) {
    console.error('Error sending confirmation email:', error);
  }
};

const sendNominationReceivedEmail = async (nominator, boss) => {
  const mailOptions = {
    from: 'Best Bosses <info@bestbosses.org>',
    to: nominator.email,
    subject: 'Thank you for your nomination!',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Thank You for Your Nomination!</h2>
        <p>Hi ${nominator.first_name},</p>
        <p>We've received your nomination for <strong>${boss.first_name} ${boss.last_name}</strong>.</p>
        <p>Thank you for taking the time to recognize outstanding leadership through Best Bosses.</p>
        <p>Our team will now review your submission to ensure it meets our publishing standards. Once it is approved, we will notify you with the live listing.</p>
        <p>We appreciate your contribution to fostering a culture of great leadership.</p>
        <p>Warm regards,<br>The Best Bosses Team</p>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('Nomination received email sent to:', nominator.email);
  } catch (error) {
    console.error('Error sending nomination received email:', error);
  }
};

const sendApprovalEmailToNominator = async (nominator, boss) => {
  const directoryLink = `${BASE_URL}/directory`;
  const bossProfileLink = `${BASE_URL}/boss/${boss.slug}`;
  const linkedInShareText = encodeURIComponent(`🏆 Congratulations to ${boss.first_name} ${boss.last_name} for being recognized as a Certified #BestBoss!\n\nWho's a manager who made a big difference in your career?\n\nGive 'em a little ❤️ today!`);
  const linkedInShareLink = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(bossProfileLink)}&text=${linkedInShareText}`;

  const mailOptions = {
    from: 'Best Bosses <info@bestbosses.org>',
    to: nominator.email,
    subject: `Your nomination of ${boss.first_name} ${boss.last_name} was approved!`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Great News! 🎉</h2>
        <p>Hi ${nominator.first_name},</p>
        <p>Great news: Your nomination of <strong>${boss.first_name} ${boss.last_name}</strong> was approved!</p>
        <p>Which means you now have full access to the Best Bosses directory:</p>
        <p>
          <a href="${directoryLink}" style="display: inline-block; background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
            View Directory
          </a>
        </p>
        <p>And to help grow the list, would you mind doing us a small but massively important favor?</p>
        <p>Just <a href="${linkedInShareLink}" style="color: #2563eb;">click here to share the love on LinkedIn</a> - and help others pay it forward too! 🙌</p>
        <p>Truly appreciated,<br>The Best Bosses Team</p>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('Approval email sent to nominator:', nominator.email);
  } catch (error) {
    console.error('Error sending approval email to nominator:', error);
  }
};

const sendApprovalEmailToBoss = async (boss, nominator) => {
  const bossProfileLink = `${BASE_URL}/boss/${boss.slug}`;
  const linkedInPostText = encodeURIComponent(`Happy to be nominated by ${nominator.first_name} ${nominator.last_name} as a #BestBoss.\n\nWho's a manager who made a big difference in your career?`);
  const linkedInShareLink = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(bossProfileLink)}&text=${linkedInPostText}`;

  // LinkedIn Add Certificate URL
  const today = new Date();
  const issueMonth = today.getMonth() + 1;
  const issueYear = today.getFullYear();
  const linkedInCertUrl = `https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent('Certified Best Boss')}&organizationId=99177270&issueYear=${issueYear}&issueMonth=${issueMonth}&certUrl=${encodeURIComponent(bossProfileLink)}`;

  // Email for job posting
  const jobPostingSubject = encodeURIComponent('Add to My Job Posting');
  const jobPostingBody = encodeURIComponent(`Just forward this email to your recruiter:\n\nCan you please add the following bullet to our "What We Offer" section:\n\n• Work with a BestBoss.org-certified top manager. Learn more here: ${bossProfileLink}`);
  const jobPostingMailto = `mailto:?subject=${jobPostingSubject}&body=${jobPostingBody}`;

  const mailOptions = {
    from: 'BestBosses.org <info@bestbosses.org>',
    to: boss.email,
    subject: `${nominator.first_name} ${nominator.last_name} Nominated You As a Best Boss!`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Congratulations! 🎉</h2>
        <p>Hi ${boss.first_name},</p>
        <p>Congrats! You've just been named a <strong>Best Boss</strong> by ${nominator.first_name} ${nominator.last_name}.</p>
        <p>Here's what they had to say about you:</p>
        <blockquote style="border-left: 4px solid #2563eb; padding-left: 16px; margin: 16px 0; font-style: italic; color: #374151;">
          "${boss.review}"
        </blockquote>
        <p>At <a href="${BASE_URL}" style="color: #2563eb;">BestBosses.org</a> (the internet's only verified manager review site), we fundamentally believe the best bosses deserve to be recognized - and to get the best talent on their teams.</p>
        <p><strong>So be sure to share your award today:</strong></p>
        <table style="margin: 24px 0;">
          <tr>
            <td style="padding: 8px 0;">
              <a href="${bossProfileLink}#download-certificate" style="display: inline-block; background: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
                📜 Download Your Certificate
              </a>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0;">
              <a href="${linkedInShareLink}" style="display: inline-block; background: #0077b5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
                💼 Post on LinkedIn
              </a>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0;">
              <a href="${linkedInCertUrl}" style="display: inline-block; background: #0077b5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
                🏅 Add to Your LinkedIn Profile
              </a>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0;">
              <a href="${jobPostingMailto}" style="display: inline-block; background: #6366f1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
                📝 Add to a Job Posting
              </a>
            </td>
          </tr>
        </table>
        <p>Congrats again! 🎉<br>-The Best Bosses Team</p>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('Approval email sent to boss:', boss.email);
  } catch (error) {
    console.error('Error sending approval email to boss:', error);
  }
};

const sendPasswordResetEmail = async (user, token) => {
  const resetLink = `${BASE_URL}/reset-password/${token}`;

  const mailOptions = {
    from: 'Best Bosses <info@bestbosses.org>',
    to: user.email,
    subject: 'Reset Your Best Bosses Password',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Password Reset Request</h2>
        <p>Hi ${user.first_name},</p>
        <p>We received a request to reset your password. Click the button below to create a new password:</p>
        <p>
          <a href="${resetLink}" style="display: inline-block; background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
            Reset Password
          </a>
        </p>
        <p>This link will expire in 1 hour.</p>
        <p>If you didn't request a password reset, you can safely ignore this email.</p>
        <p>-The Best Bosses Team</p>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('Password reset email sent to:', user.email);
  } catch (error) {
    console.error('Error sending password reset email:', error);
  }
};

module.exports = {
  sendConfirmationEmail,
  sendNominationReceivedEmail,
  sendApprovalEmailToNominator,
  sendApprovalEmailToBoss,
  sendPasswordResetEmail
};
