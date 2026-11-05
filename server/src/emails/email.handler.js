import { resendClient, sender } from "../lib/resend.js"
import { welcomeEmailTemplate } from "./email.template.js"

export const sendWelcomeEmail = async (userEmail, username, clientURL) => {
    const template = welcomeEmailTemplate(username, clientURL);

    const { data, error } = await resendClient.emails.send({
        from: `${sender.name} <${sender.email}>`,
        to: userEmail,
        subject: template.subject || "Welcome to SONIC!",
        html: template.html,
        text: template.text
    });

    if (error) {
        console.error("Error sending welcome email from Resend: ", error);
        return { success: false, error };
    }
    
    console.log("Welcome Email sent successfully: ", data);
    return { success: true, data };
}