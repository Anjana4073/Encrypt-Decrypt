import express from 'express';
import crypto from 'crypto';

const app = express();
app.use(express.json());

//secret password used to derive encryption key
const SECRET_KEY = 'my-secret-password';
//generate 32 byte key
function getKey() {
    return crypto.scryptSync(SECRET_KEY, 'salt', 32);
}

// Encryption
function encrypt(text) {
    const key = getKey();

    // Generate a random IV
    const iv = crypto.randomBytes(16);

    // Create a cipher
    const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);

    // Encrypt
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return iv.toString('hex') + ':' + encrypted;
}
//return iv and encrypted data to together

//decrypt
function decrypt(encryptedText) {
    const key = getKey();

    //separate iv and encrypted data
    const parts = encryptedText.split(':');

    const iv = Buffer.from(parts[0], 'hex');
    const encryptedData = parts[1];

    // Create decipher
    const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);

    // Decrypt
    let decrypted = decipher.update(encryptedData, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;

}

//encryption route
app.post('/encrypt', (req, res) => {
    try {
        const { text } = req.body;
        const encryptedText = encrypt(text);
        res.json({
            originalText: text,
            encryptedText: encryptedText
        })
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
})

//decrypt route
app.post('/decrypt', (req, res) => {
    try{
        const {encryptedText}=req.body;
        const decryptedText=decrypt(encryptedText)
        res.json({
            decryptedText
        })
    }catch(error){
        res.status(500).json({
            message:"invalid text"
        })
    }
})
app.listen(3000, () => {
    console.log("server running at http://localhost:3000")
})