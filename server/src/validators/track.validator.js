export const validateGetTrackById = (req, res, next) => {
    const { trackId } = req.params;

    if (!trackId || typeof trackId !== 'string' || !trackId.trim()) {
        return res.status(400).json({
            success: false,
            code: 'INVALID_TRACK_ID',
            message: 'Valid track ID is required'
        });
    }

    next();
};
