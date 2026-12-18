import { ENV } from '../lib/env.js';
import { demoTracks } from './demoTracks.js';


export const tracks = [
    {
        trackId: "TRACK001",
        title: "500 Miles",
        artist: null,
        album: null,
        duration: null,
        genre: null,
        audioUrl: "/trackAudio/500_Miles.m4a",
        thumbnailUrl: null,
        createdAt: new Date()
    },
    {
        trackId: "TRACK002",
        title: "After Dark x Sweater Weather",
        artist: "Cole Russo",
        album: null,
        duration: null,
        genre: "Mashup",
        audioUrl: "/trackAudio/After_Dark_X_Sweater_Weather.mp3",
        thumbnailUrl: null,
        createdAt: new Date()
    },
    {
        trackId: "TRACK003",
        title: "Attention x Jaadugar",
        artist: null,
        album: null,
        duration: null,
        genre: "Mashup",
        audioUrl: "/trackAudio/Attention_X_Jaadugar.mp3",
        thumbnailUrl: null,
        createdAt: new Date()
    },
    {
        trackId: "TRACK004",
        title: "Duniya Kisi Ke Pyar Mein",
        artist: null,
        album: null,
        duration: null,
        genre: null,
        audioUrl: null,
        thumbnailUrl: null,
        createdAt: new Date()
    },
    {
        trackId: "TRACK005",
        title: "End of Beginning",
        artist: "Djo",
        album: "DECIDE",
        duration: 159,
        genre: "Indie Pop",
        audioUrl: "/trackAudio/End_Of_Beginning.mp3",
        thumbnailUrl: null,
        createdAt: new Date()
    },
    {
        trackId: "TRACK006",
        title: "Helium",
        artist: null,
        album: null,
        duration: null,
        genre: null,
        audioUrl: "/trackAudio/Helium.mp3",
        thumbnailUrl: null,
        createdAt: new Date()
    },
    {
        trackId: "TRACK007",
        title: "Kehne Lagaa",
        artist: null,
        album: null,
        duration: null,
        genre: null,
        audioUrl: "/trackAudio/Kehne_Lagaa.mp3",
        thumbnailUrl: null,
        createdAt: new Date()
    },
    {
        trackId: "TRACK008",
        title: "No One Noticed",
        artist: "The Marías",
        album: "Submarine",
        duration: 236,
        genre: "Alternative Pop",
        audioUrl: "/trackAudio/No_One_Noticed.mp3",
        thumbnailUrl: null,
        createdAt: new Date()
    },
    {
        trackId: "TRACK009",
        title: "Someone You Loved",
        artist: "Lewis Capaldi",
        album: "Divinely Uninspired to a Hellish Extent",
        duration: null,
        genre: "Pop",
        audioUrl: "/trackAudio/Someone_You_Loved.mp3",
        thumbnailUrl: null,
        createdAt: new Date()
    },
    {
        trackId: "TRACK010",
        title: "Somewhere Only We Know",
        artist: "Keane",
        album: "Hopes and Fears",
        duration: 236,
        genre: "Alternative Rock",
        audioUrl: "/trackAudio/Somewhere_Only_We_Know.mp3",
        thumbnailUrl: null,
        createdAt: new Date()
    },
    {
        trackId: "TRACK011",
        title: "Tere Mast Mast Do Nain",
        artist: "Rahat Fateh Ali Khan, Shreya Ghoshal",
        album: "Dabangg",
        duration: 360,
        genre: "Bollywood",
        audioUrl: "/trackAudio/Tere_Mast_Mast_Do_Nain.mp3",
        thumbnailUrl: null,
        createdAt: new Date()
    },
    {
        trackId: "TRACK012",
        title: "The Winner Takes It All",
        artist: "ABBA",
        album: "Super Trouper",
        duration: 294,
        genre: "Pop",
        audioUrl: "/trackAudio/The_Winner_Takes_It_All.mp3",
        thumbnailUrl: null,
        createdAt: new Date()
    },
    {
        trackId: "TRACK013",
        title: "Udaariyaan",
        artist: "Satinder Sartaaj",
        album: null,
        duration: null,
        genre: "Punjabi",
        audioUrl: "/trackAudio/Udaarian.mp3",
        thumbnailUrl: null,
        createdAt: new Date()
    },
    {
        trackId: "TRACK014",
        title: "Woh Na Hoga To Kya Kami Hogi",
        artist: null,
        album: null,
        duration: null,
        genre: "Hindi",
        audioUrl: "/trackAudio/Woh_Na_Hoga_To_Kya_Kami_Hogi.m4a",
        thumbnailUrl: null,
        createdAt: new Date()
    },
    {
        trackId: "TRACK015",
        title: "Yellow",
        artist: "Coldplay",
        album: "Parachutes",
        duration: null,
        genre: "Alternative Rock",
        audioUrl: "/trackAudio/Yellow.m4a",
        thumbnailUrl: null,
        createdAt: new Date()
    },
    {
        trackId: "TRACK016",
        title: "Yun Zindagi Ki Raah Mein",
        artist: null,
        album: null,
        duration: null,
        genre: "Hindi",
        audioUrl: null,
        thumbnailUrl: null,
        createdAt: new Date()
    }
];

export const availableTracks = ENV.NODE_ENV === "production"
    ? demoTracks
    : tracks.filter((track) => track.audioUrl);
