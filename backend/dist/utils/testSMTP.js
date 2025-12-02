"use strict";
/**
 * Test SMTP Connection
 * Run this script to diagnose SMTP issues
 * Usage: npx ts-node src/utils/testSMTP.ts
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mailer_1 = require("./mailer");
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
// Load .env
dotenv_1.default.config({ path: path_1.default.resolve(__dirname, '../../.env') });
async function testSMTP() {
    console.log('\n🔍 Testing SMTP Configuration...\n');
    console.log('Configuration:');
    console.log(`  EMAIL_HOST: ${process.env.EMAIL_HOST || 'NOT SET'}`);
    console.log(`  EMAIL_PORT: ${process.env.EMAIL_PORT || 'NOT SET (default: 587)'}`);
    console.log(`  EMAIL_USER: ${process.env.EMAIL_USER || 'NOT SET'}`);
    console.log(`  EMAIL_PASSWORD: ${process.env.EMAIL_PASSWORD ? '✅ SET' : '❌ NOT SET'}`);
    console.log(`  EMAIL_FROM: ${process.env.EMAIL_FROM || 'NOT SET'}\n`);
    if (!process.env.EMAIL_HOST && !process.env.EMAIL_SERVICE) {
        console.error('❌ No email configuration found!');
        console.log('\nPlease add email configuration to backend/.env:');
        console.log('  EMAIL_HOST=mail5016.site4now.net');
        console.log('  EMAIL_PORT=587');
        console.log('  EMAIL_USER=your-email@birdviewinsurance.com');
        console.log('  EMAIL_PASSWORD=your-password\n');
        process.exit(1);
    }
    // Test connection
    console.log('Testing SMTP connection...');
    try {
        await new Promise((resolve, reject) => {
            mailer_1.transporter.verify((error, success) => {
                if (error) {
                    console.error('\n❌ SMTP Connection Failed:');
                    console.error(`   Error: ${error.message}`);
                    const errorWithCode = error;
                    console.error(`   Code: ${errorWithCode.code || 'N/A'}`);
                    if (error.message.includes('timeout')) {
                        console.error('\n💡 Troubleshooting:');
                        console.error('   1. Check if EMAIL_PORT is correct (should be 587 or 465)');
                        console.error('   2. Verify EMAIL_HOST is correct');
                        console.error('   3. Check firewall/network settings');
                        console.error('   4. Contact your email provider for correct SMTP settings');
                    }
                    else if (error.message.includes('authentication')) {
                        console.error('\n💡 Troubleshooting:');
                        console.error('   1. Verify EMAIL_USER and EMAIL_PASSWORD are correct');
                        console.error('   2. Check if your email account allows SMTP access');
                        console.error('   3. Some providers require app-specific passwords');
                    }
                    reject(error);
                }
                else {
                    console.log('\n✅ SMTP Connection Successful!');
                    console.log('   Email configuration is working correctly.\n');
                    resolve();
                }
            });
        });
    }
    catch (error) {
        console.error('\n❌ Connection test failed:', error.message);
        process.exit(1);
    }
    // Test sending (optional - uncomment to test actual email sending)
    /*
    console.log('\nTesting email send...');
    try {
      const testEmail = process.env.TEST_EMAIL || process.env.EMAIL_USER;
      if (!testEmail) {
        console.log('⚠️  Skipping send test - no TEST_EMAIL configured');
        return;
      }
      
      await transporter.sendMail({
        from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
        to: testEmail,
        subject: 'SMTP Test Email',
        text: 'This is a test email from your ticketing system.',
        html: '<p>This is a test email from your ticketing system.</p>'
      });
      
      console.log(`✅ Test email sent successfully to ${testEmail}`);
    } catch (error: any) {
      console.error('❌ Email send test failed:', error.message);
    }
    */
}
testSMTP().catch(console.error);
//# sourceMappingURL=testSMTP.js.map