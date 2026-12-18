import { ENV } from '../lib/env.js';

export const rooms = ENV.NODE_ENV === "production" ? [] : [
                    {
                        roomId: "SONIC124",
                        description: "Hey, this is a description",
                        hostUsername: "USER124",
                        isPrivate: false,
                        password: null,
                        maxParticipants: 10,
                        status: "active",
                        
                        participants: [
                            {
                                username: "USER124",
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
                        hostUsername: "sonicuser",
                        isPrivate: false,
                        password: null,
                        maxParticipants: 10,
                        status: "active",
                        
                        participants: [
                            {
                                username: "sonicuser",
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