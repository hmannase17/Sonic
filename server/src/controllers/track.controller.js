import { availableTracks } from '../DB/tracks.js';

const formatDuration = (sec) => {
    if (!sec || typeof sec !== 'number') return '3:30';
    const mins = Math.floor(sec / 60);
    const remainingSec = sec % 60;
    return `${mins}:${remainingSec < 10 ? '0' : ''}${remainingSec}`;
};

export const getTracks = (req, res) => {
    const formattedTracks = availableTracks.map((track) => ({
        id: track.trackId,
        trackId: track.trackId,
        title: track.title,
        artist: track.artist || 'Unknown Artist',
        album: track.album || 'Single',
        genre: track.genre || 'Audio',
        durationSec: track.duration || 210,
        duration: track.duration ? formatDuration(track.duration) : '3:30',
        audioUrl: track.audioUrl,
        thumbnailUrl: track.thumbnailUrl || null,
        createdAt: track.createdAt
    }));

    return res.status(200).json({
        success: true,
        code: 'TRACKS_FETCHED',
        count: formattedTracks.length,
        tracks: formattedTracks
    });
};

export const getTrackById = (req, res) => {
    const { trackId } = req.params;
    const track = availableTracks.find((t) => t.trackId === trackId);

    if (!track) {
        return res.status(404).json({
            success: false,
            code: 'TRACK_NOT_FOUND',
            message: 'Track does not exist'
        });
    }

    const formattedTrack = {
        id: track.trackId,
        trackId: track.trackId,
        title: track.title,
        artist: track.artist || 'Unknown Artist',
        album: track.album || 'Single',
        genre: track.genre || 'Audio',
        durationSec: track.duration || 210,
        duration: track.duration ? formatDuration(track.duration) : '3:30',
        audioUrl: track.audioUrl,
        thumbnailUrl: track.thumbnailUrl || null,
        createdAt: track.createdAt
    };

    return res.status(200).json({
        success: true,
        code: 'TRACK_FETCHED',
        track: formattedTrack
    });
};
