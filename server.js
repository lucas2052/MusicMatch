const express = require('express');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const cors = require('cors');
const path = require('path');
const { AudioContext } = require('node-web-audio-api');
const app = express();

app.use(express.json());
app.use(cors()); 

const USERS_FILE = path.join(__dirname, 'users.json');
const SONGS_FILE = path.join(__dirname, 'songs.json'); 

if (!fs.existsSync(USERS_FILE)) fs.writeFileSync(USERS_FILE, JSON.stringify([]));
if (!fs.existsSync(SONGS_FILE)) fs.writeFileSync(SONGS_FILE, JSON.stringify([])); 

const getUsers = () => JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'));
const getSongs = () => JSON.parse(fs.readFileSync(SONGS_FILE, 'utf8')); 


const multer = require('multer'); 


const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadPath = path.join(__dirname, 'uploads');
        if (!fs.existsSync(uploadPath)) fs.mkdirSync(uploadPath); 
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
 
        cb(null, Date.now() + '-' + file.originalname);
    }
});
const upload = multer({ storage: storage });


app.post('/api/upload-song', upload.single('musicFile'), async (req, res) => {
    const { username, title, artist } = req.body;
    const file = req.file;

    if (!file) return res.status(400).json({ message: "Please select a file to upload" });

    const genes = await analyzeAudio(file.path);

    const songs = getSongs();
    const newSong = {
        id: Date.now().toString(),
        username,
        title,
        artist,
        filePath: file.path, 
        fileName: file.filename,
        energy: genes.energy, 
        sharpness: genes.sharpness,
        bpm: genes.bpm,
        analyzed: true
    };

    songs.push(newSong);
    fs.writeFileSync(SONGS_FILE, JSON.stringify(songs, null, 2));
    res.status(201).json({ message: "File uploaded successfully!", song: newSong });
});

app.get('/api/user-songs', (req, res) => {
    const { username } = req.query;
    const songs = getSongs(); 
    

    const userSongs = songs.filter(s => s.username === username);
    
    console.log(`User ${username} is querying song list, found ${userSongs.length} songs`);
    res.json(userSongs);
});


async function analyzeAudio(filePath) {
    try {
        const audioContext = new AudioContext();
        const fileBuffer = fs.readFileSync(filePath);
        const audioBuffer = await audioContext.decodeAudioData(fileBuffer.buffer);
        const rawData = audioBuffer.getChannelData(0); 
        const sampleRate = audioBuffer.sampleRate;

    
        const points = [0.2, 0.4, 0.6, 0.8]; 
        let totalRMS = 0;
        let totalZCR = 0;
        const windowSize = 4096; 

        points.forEach(p => {
            const pos = Math.floor(rawData.length * p); 
            const signal = rawData.slice(pos, pos + windowSize);
            if (signal.length < windowSize) return; 

     
            let sumSquares = 0;
            for (let i = 0; i < signal.length; i++) sumSquares += signal[i] * signal[i]; 
            totalRMS += Math.sqrt(sumSquares / signal.length);

          
            let crossings = 0;
            for (let i = 1; i < signal.length; i++) {
                if (signal[i] * signal[i-1] < 0) crossings++;  
            }
            totalZCR += (crossings / signal.length);
        });

   
        const durationToAnalyze = 10; 
        const startPos = Math.floor(rawData.length * 0.2);
        const endPos = Math.min(startPos + (sampleRate * durationToAnalyze), rawData.length); 
        const section = rawData.slice(startPos, endPos);

        let beats = 0;
        let threshold = 0.2; 
        for (let i = 0; i < section.length; i += 2048) {
            let sum = 0;
            for (let j = 0; j < 2048 && (i + j) < section.length; j++) {
                sum += section[i + j] * section[i + j];
            }
            if (Math.sqrt(sum / 2048) > threshold) {
                beats++;
                i += 4096; 
            }
        }

        const bpm = beats * 6;
        const avgEnergy = totalRMS / points.length;
        const avgSharpness = totalZCR / points.length;

        console.log(`>>> Analysis Complete: ${path.basename(filePath)} | BPM: ${bpm}, E: ${avgEnergy.toFixed(4)}`);

        return {
            energy: avgEnergy.toFixed(6),
            sharpness: avgSharpness.toFixed(6),
            bpm: bpm
        };
    } catch (e) {
        console.error("Analysis failed:", e);
        return { energy: "0.100000", sharpness: "0.050000", bpm: 120 };
    }
}



app.get('/api/match', (req, res) => {
    const { username } = req.query;
    const allSongs = getSongs();


    const mySongs = allSongs.filter(s => s.username === username);
    const myAvg = {
        energy: mySongs.reduce((sum, s) => sum + parseFloat(s.energy), 0) / mySongs.length,
        sharpness: mySongs.reduce((sum, s) => sum + parseFloat(s.sharpness), 0) / mySongs.length,
        bpm: mySongs.reduce((sum, s) => sum + (s.bpm || 120), 0) / mySongs.length
    };


    const otherUsernames = [...new Set(allSongs.map(s => s.username))].filter(name => name !== username);


    const matchResults = otherUsernames.map(otherName => {
        const theirSongs = allSongs.filter(s => s.username === otherName);
        const theirAvg = {
            energy: theirSongs.reduce((sum, s) => sum + parseFloat(s.energy), 0) / theirSongs.length,
            sharpness: theirSongs.reduce((sum, s) => sum + parseFloat(s.sharpness), 0) / theirSongs.length,
            bpm: theirSongs.reduce((sum, s) => sum + (s.bpm || 120), 0) / theirSongs.length
        };


        const distance = Math.sqrt(
            Math.pow(myAvg.energy - theirAvg.energy, 2) + 
            Math.pow(myAvg.sharpness - theirAvg.sharpness, 2) +
            Math.pow((myAvg.bpm - theirAvg.bpm) / 150, 2) 
        );

        const score = Math.max(0, (1 - distance / 1.732) * 100).toFixed(0);

        return { username: otherName, score: parseInt(score) };
    });

    matchResults.sort((a, b) => b.score - a.score);

    const bestMatch = matchResults[0] || { username: "No one found", score: 0 };

    res.json({
        myStats: {
            energy: parseFloat(myAvg.energy).toFixed(2),
            sharpness: parseFloat(myAvg.sharpness).toFixed(2),
            bpm: Math.round(myAvg.bpm)
        },
        matchWith: bestMatch.username, 
        score: bestMatch.score          
    });
    });



app.post('/api/register', async (req, res) => {
    const { username, password } = req.body;
    const users = getUsers();

    if (users.find(u => u.username === username)) {
        return res.status(400).json({ message: "Username already exists" });
    }


    const hashedPassword = await bcrypt.hash(password, 10);
    
    const newUser = { id: Date.now(), username, password: hashedPassword };
    users.push(newUser);
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
    
    res.status(201).json({ message: "Registration successful!" });
});


app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    const users = getUsers();
    const user = users.find(u => u.username === username);

    if (!user) {
        return res.status(401).json({ message: "User does not exist" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (isMatch) {

        const { password, ...safeUser } = user;
        res.json({ message: "Login successful", user: safeUser });
    } else {
        res.status(401).json({ message: "Incorrect password" });
    }
});

app.listen(3001, () => console.log('✅ Backend started at：http://localhost:3001'));