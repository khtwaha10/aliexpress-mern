import sgMail from '@sendgrid/mail'
sgMail.setApiKey(process.env.SENDGRID_API_KEY)

export async function sendEmail({ to, subject, html }) {
  await sgMail.send({ from: process.env.SENDGRID_FROM_EMAIL, to, subject, html })
}

export const emailTemplates = {
  welcome: (name) => ({
    subject: 'Welcome to our marketplace!',
    html: `<h1>Hi ${name}, welcome aboard!</h1><p>Start shopping now.</p>`,
  }),
  orderConfirmed: (orderId, total) => ({
    subject: `Order #${orderId} confirmed`,
    html: `<h2>Your order has been confirmed.</h2><p>Total: $${total}</p>`,
  }),
  passwordReset: (link) => ({
    subject: 'Reset your password',
    html: `<p>Click <a href="${link}">here</a> to reset your password. Link expires in 1 hour.</p>`,
  }),
}
