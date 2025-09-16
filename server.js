const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Telegram Bot Configuration
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;

// Send message to Telegram
async function sendTelegramMessage(message) {
    try {
        const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
        const response = await axios.post(url, {
            chat_id: TELEGRAM_CHAT_ID,
            text: message,
            parse_mode: 'HTML'
        });
        return response.data;
    } catch (error) {
        console.error('Error sending Telegram message:', error);
        throw error;
    }
}

// Format contact form message
function formatContactMessage(data) {
    return `
🆕 <b>Новая заявка с сайта!</b>

👤 <b>Имя:</b> ${data.name}
📞 <b>Телефон:</b> ${data.phone}
🎯 <b>Услуга:</b> ${data.service}
💬 <b>Сообщение:</b>
${data.message}

⏰ <b>Время:</b> ${new Date().toLocaleString('ru-RU')}
    `.trim();
}

// API endpoint for contact form
app.post('/api/contact', async (req, res) => {
    try {
        const { name, phone, service, message } = req.body;
        
        // Validate required fields
        if (!name || !phone || !service || !message) {
            return res.status(400).json({ 
                success: false, 
                message: 'Пожалуйста, заполните все обязательные поля' 
            });
        }
        
        // Format and send message to Telegram
        const telegramMessage = formatContactMessage({ name, phone, service, message });
        await sendTelegramMessage(telegramMessage);
        
        res.json({ 
            success: true, 
            message: 'Заявка успешно отправлена! Я свяжусь с вами в ближайшее время.' 
        });
        
    } catch (error) {
        console.error('Contact form error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Произошла ошибка при отправке заявки. Попробуйте еще раз.' 
        });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Server is running' });
});

// Serve static files
app.use(express.static('.'));

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📱 Telegram notifications: ${TELEGRAM_BOT_TOKEN ? 'Configured' : 'Not configured'}`);
});

module.exports = app;
