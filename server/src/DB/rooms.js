export const rooms = [
                    {
                        roomId: "SONIC124",
                        description: "Hey, this is a description",
                        hostId: "USER124",
                        isPrivate: false,
                        password: null,
                        maxParticipants: 10,
                        status: "active",
                        
                        participants: [
                            {
                                userId: "USER124",
                                joinedAt: new Date(),
                                role: "host"
                            }
                        ],
                        
                        playback: {
                            currentSongId: null,
                            isPlaying: false,
                            currentTime: 0,
                            updatedAt: null,
                            updatedBy: null
                        },
                        
                        queue: [],
                        
                        createdAt: new Date(),
                        updatedAt: new Date()
                    },
                    
                    {
                        roomId: "SONIC123",
                        description: "Hey, this is a description",
                        hostId: "USER123",
                        isPrivate: false,
                        password: null,
                        maxParticipants: 10,
                        status: "active",
                        
                        participants: [
                            {
                                userId: "USER123",
                                joinedAt: new Date(),
                                role: "host"
                            }
                        ],
                        
                        playback: {
                            currentSongId: null,
                            isPlaying: false,
                            currentTime: 0,
                            updatedAt: null,
                            updatedBy: null
                        },

                        queue: [],

                        createdAt: new Date(),
                        updatedAt: new Date()
                    }
]