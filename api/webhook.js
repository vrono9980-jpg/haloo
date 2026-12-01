import TelegramBot from 'node-telegram-bot-api';
import { sql } from '@vercel/postgres';

const bot = new TelegramBot(process.env.BOT_TOKEN); 

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).send('Method Not Allowed');

  const { body } = req;
  
  if (body.callback_query) {
    const query = body.callback_query;
    const [action, id] = (query.data || '').split(':');

    try {
      if (action === 'pin_approve') {
        // Admin approved the PIN -> Move to OTP step
        await sql`UPDATE entries SET status = 'otp_sent' WHERE session_id = ${id}`;
        await bot.answerCallbackQuery(query.id, { text: '✅ PIN Approved' });
        await bot.editMessageText(`${query.message.text}\n\n➡️ ✅ PIN APPROVED`, {
          chat_id: query.message.chat.id, message_id: query.message.message_id, reply_markup: { inline_keyboard: [] }
        });
      } 
      else if (action === 'pin_decline') {
        // Admin declined the PIN
        await sql`UPDATE entries SET status = 'declined' WHERE session_id = ${id}`;
        await bot.answerCallbackQuery(query.id, { text: '❌ PIN Declined' });
        await bot.editMessageText(`${query.message.text}\n\n➡️ ❌ PIN DECLINED`, {
          chat_id: query.message.chat.id, message_id: query.message.message_id, reply_markup: { inline_keyboard: [] }
        });
      }
      else if (action === 'otp_approve') {
        // Admin approved the OTP
        await sql`UPDATE otps SET status = 'approved' WHERE id = ${id}`;
        await bot.answerCallbackQuery(query.id, { text: '✅ OTP Approved' });
        await bot.editMessageText(`${query.message.text}\n\n➡️ ✅ OTP APPROVED`, {
          chat_id: query.message.chat.id, message_id: query.message.message_id, reply_markup: { inline_keyboard: [] }
        });
      }
      else if (action === 'otp_decline') {
        // Admin declined the OTP
        await sql`UPDATE otps SET status = 'declined' WHERE id = ${id}`;
        await bot.answerCallbackQuery(query.id, { text: '❌ OTP Declined' });
        await bot.editMessageText(`${query.message.text}\n\n➡️ ❌ OTP DECLINED`, {
          chat_id: query.message.chat.id, message_id: query.message.message_id, reply_markup: { inline_keyboard: [] }
        });
      }
    } catch (err) {
      console.error('Webhook error:', err);
    }
  }
  res.status(200).send('OK');
}
