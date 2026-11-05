function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, (char) => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[char];
    });
}

export function welcomeEmailTemplate(username, welcomeLink) {
    const safeUsername = escapeHTML(username);
    const safeLink = escapeHTML(welcomeLink);

    const bannerUrl =
        "https://images.unsplash.com/photo-1510577956525-69bd3c29339e?q=80&w=1470&auto=format&fit=crop";

    return {
        subject: "Welcome to Sonic! 🎧",

        html: `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Welcome to Sonic</title>
            </head>

            <body style="
                margin: 0;
                padding: 30px 12px;
                background-color: #101014;
                font-family: Arial, Helvetica, sans-serif;
                color: #ffffff;
            ">

                <div style="
                    max-width: 600px;
                    margin: 0 auto;
                    overflow: hidden;
                    background-color: #1b1b23;
                    border: 1px solid #30303b;
                    border-radius: 16px;
                ">

                    <div style="
                        width: 100%;
                        height: 230px;
                        overflow: hidden;
                    ">
                        <img
                            src="${bannerUrl}"
                            alt="Music and headphones"
                            width="600"
                            style="
                                display: block;
                                width: 100%;
                                height: 230px;
                                object-fit: cover;
                                border: 0;
                            "
                        />
                    </div>

                    <div style="padding: 35px 32px;">

                        <p style="
                            margin: 0 0 12px;
                            color: #a78bfa;
                            font-size: 12px;
                            font-weight: bold;
                            letter-spacing: 3px;
                            text-transform: uppercase;
                        ">
                            WELCOME TO THE COMMUNITY
                        </p>

                        <h1 style="
                            margin: 0 0 22px;
                            color: #ffffff;
                            font-family: 'Space Grotesk', Arial, sans-serif;
                            font-size: 30px;
                            line-height: 1.3;
                            font-weight: 700;
                        ">
                            Hey ${safeUsername},<br>
                            Welcome to Sonic! 🎧
                        </h1>

                        <p style="
                            color: #c4c4ce;
                            font-size: 15px;
                            line-height: 1.8;
                            margin-bottom: 18px;
                        ">
                            We're excited to have you here.
                            Sonic is all about bringing people together
                            through music, no matter where they are.
                        </p>

                        <p style="
                            color: #c4c4ce;
                            font-size: 15px;
                            line-height: 1.8;
                            margin-bottom: 25px;
                        ">
                            Create your own listening room, invite your
                            friends, share your favourite tracks, and
                            experience music together in sync.
                        </p>

                        <div style="
                            padding: 20px;
                            margin: 25px 0;
                            background-color: #252530;
                            border: 1px solid #383846;
                            border-radius: 12px;
                        ">
                            <p style="
                                margin: 0 0 14px;
                                color: #ffffff;
                                font-size: 16px;
                                font-weight: bold;
                            ">
                                Your music journey starts here.
                            </p>

                            <p style="
                                margin: 0;
                                color: #b5b5c2;
                                font-size: 14px;
                                line-height: 1.9;
                            ">
                                🎵 Create listening rooms<br>
                                🎧 Listen together in sync<br>
                                👥 Bring your friends along
                            </p>
                        </div>

                        <div style="
                            text-align: center;
                            margin: 35px 0;
                        ">
                            <a
                                href="${safeLink}"
                                style="
                                    display: inline-block;
                                    padding: 15px 35px;
                                    background-color: #8b5cf6;
                                    color: #ffffff;
                                    text-decoration: none;
                                    border-radius: 8px;
                                    font-size: 15px;
                                    font-weight: bold;
                                    letter-spacing: 0.3px;
                                "
                            >
                                Explore Sonic →
                            </a>
                        </div>

                        <p style="
                            color: #a5a5b1;
                            font-size: 14px;
                            line-height: 1.7;
                            text-align: center;
                        ">
                            Got your headphones ready?<br>
                            Your next favourite listening session awaits.
                        </p>

                    </div>

                    <div style="
                        padding: 24px;
                        background-color: #15151c;
                        border-top: 1px solid #30303b;
                        text-align: center;
                    ">

                        <h2 style="
                            margin: 0 0 8px;
                            color: #a78bfa;
                            font-family: 'Space Grotesk', Arial, sans-serif;
                            font-size: 22px;
                            letter-spacing: 3px;
                        ">
                            SONIC
                        </h2>

                        <p style="
                            margin: 0;
                            color: #888894;
                            font-size: 12px;
                            line-height: 1.7;
                        ">
                            Made for music. Made for sharing.<br>
                            The Sonic Team
                        </p>

                    </div>

                </div>

            </body>
            </html>
        `,

        text: `
Hey ${username},

Welcome to Sonic! 🎧

We're excited to have you here.

Sonic brings people together through music.
Create your own listening room, invite your friends,
and experience music together in sync.

Your music journey starts here:

- Create listening rooms
- Listen together in sync
- Bring your friends along

Explore Sonic:
${welcomeLink}

Got your headphones ready?
Your next favourite listening session awaits.

Made for music. Made for sharing.
The Sonic Team
        `
    };
}