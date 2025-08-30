// netlify/functions/generate-qr.js
const QRCode = require('qrcode');

exports.handler = async function(event, context) {
  // CORS headers ထည့်ပါ
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
  };

  // Handle preflight request
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers,
      body: ''
    };
  }

  // Get query parameters
  const params = event.queryStringParameters;
  const text = params?.text;
  const format = params?.format || 'png';
  const size = parseInt(params?.size) || 200;
  const margin = parseInt(params?.margin) || 2;

  if (!text) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ error: 'Text parameter is required. Use ?text=YOUR_TEXT' })
    };
  }

  try {
    if (format === 'svg') {
      // Generate SVG QR code
      const svg = await QRCode.toString(text, {
        type: 'svg',
        width: size,
        margin: margin,
        color: {
          dark: params?.dark || '#000000',
          light: params?.light || '#FFFFFF'
        }
      });

      return {
        statusCode: 200,
        headers: {
          ...headers,
          'Content-Type': 'image/svg+xml',
          'Cache-Control': 'public, max-age=3600'
        },
        body: svg
      };
    } else {
      // Generate PNG QR code (default)
      const pngBuffer = await QRCode.toBuffer(text, {
        width: size,
        margin: margin,
        color: {
          dark: params?.dark || '#000000',
          light: params?.light || '#FFFFFF'
        }
      });

      return {
        statusCode: 200,
        headers: {
          ...headers,
          'Content-Type': 'image/png',
          'Cache-Control': 'public, max-age=3600'
        },
        body: pngBuffer.toString('base64'),
        isBase64Encoded: true
      };
    }
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message })
    };
  }
};