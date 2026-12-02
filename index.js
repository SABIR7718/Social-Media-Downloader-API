/*
 * © 2026 SeXyxeon (VOIDSEC)
 *
 * ⚠️ COPYRIGHT NOTICE
 * This source code is protected under copyright law.
 * Any form of re-uploading, recoding, modification,
 * selling, or redistribution WITHOUT explicit permission
 * from the original author is strictly prohibited.
 *
 * ❌ NO CREDIT = NO PERMISSION
 * ❌ DO NOT CLAIM THIS CODE AS YOUR OWN
 *
 * ✔️ Usage or modification is allowed ONLY
 * with prior permission and proper credit.
 *
 * OFFICIAL LINKS (ONLY):
 * YouTube   : https://youtube.com/@voidsec7718
 * Instagram : sabir._7718
 * Telegram  : https://t.me/SABIR7718
 * GitHub    : https://github.com/SABIR7718
 * WhatsApp  : +91 73650 85213
 *
 * Violations may result in DMCA takedown
 * or termination of the Telegram bot.
 */

const express = require('express');
const cors = require('cors');
const {
    log
} = require("@sabir7718/log");
const config = require('./config');
const axios = require("axios");
const qs = require("qs");
const fs = require('fs');
const path = require('path');

const audioDir = path.join(__dirname, 'public/audio');

if (!fs.existsSync(audioDir)) {
    fs.mkdirSync(audioDir, {
        recursive: true
    });
}

async function StartLovingInsta(url_media, LOVE = {
    retries: 5,
    delay: 1000
}) {
    try {

        try {

            const apiUrl = "https://rabbitapi.nett.to/api/insta2?url=" + encodeURIComponent(url_media);

            const {
                data
            } = await axios.get(apiUrl, {
                timeout: 20000
            });

            if (data && data.status === true && data.url) {

                return {
                    url_list: [data.url]
                };

            }


            throw new Error("Rabbit API failed");

        } catch (apiErr) {

            log('error', 'INSTA_API_FAIL', apiErr.message);

        }

        url_media = await check_IS_S7_LoVe_SY(url_media);

        const SHORTCODE = getShortcode(url_media);

        const INSTAGRAM_REQUEST = await instagramRequest(
            SHORTCODE,
            LOVE.retries,
            LOVE.delay
        );

        const OUTPUT_DATA = SYxS7(INSTAGRAM_REQUEST);

        return OUTPUT_DATA;

    } catch (err) {

        throw err;

    }
}


async function StartLovingFace(videoUrl, cookie, useragent) {
    const parseString = (string) => JSON.parse(`{"text": "${string}"}`).text;

    try {

        const fbUrl = `https://rabbitapi.nett.to/api/fb3?url=${encodeURIComponent(videoUrl)}`;

        const {
            data
        } = await axios.get(fbUrl, {
            timeout: 15000
        });

        if (data?.status && (data.sd || data.hd)) {

            return {
                url: videoUrl,
                duration_ms: 0,
                sd: data.sd || "",
                hd: data.hd || "",
                title: data.title || "Facebook Video",
                thumbnail: data.thumbnail || "https://placeholder.com/fb-video.jpg"
            };


        }

        throw new Error("Rabbit API failed");

    } catch (err) {

        log('error', 'FB_API_FAIL', err.message);

    }

    try {
        const fb3Url = `https://rabbitapi.nett.to/api/fb3?url=${encodeURIComponent(videoUrl)}`;
        const {
            data
        } = await axios.get(fb3Url, {
            timeout: 15000
        });

        if (data?.status && data.result && typeof data.result === 'string') {
            return {
                url: videoUrl,
                duration_ms: 0,
                sd: data.result,
                hd: "",
                title: "Facebook Video",
                thumbnail: ""
            };
        }
    } catch (err) {
        log('error', 'FB_API_FB3_FAIL', err.message);
    }

    return new Promise((resolve, reject) => {
        const headers = {
            "authority": "www.facebook.com",
            "user-agent": useragent || "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/89.0.4389.114 Safari/537.36",
            "cookie": cookie || "sb=Rn8BYQvCEb2fpMQZjsd6L382;",
            "accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8"
        };

        if (!videoUrl || !videoUrl.trim()) return reject("Please specify the Facebook URL");

        axios.get(videoUrl, {
            headers,
            timeout: 20000
        }).then(({
            data: html
        }) => {
            html = html.replace(/&quot;/g, '"').replace(/&amp;/g, "&");

            const sdMatch = html.match(/"browser_native_sd_url":"(.*?)"/) ||
                html.match(/"playable_url":"(.*?)"/) ||
                html.match(/sd_src\s*:\s*"([^"]*)"/);

            const hdMatch = html.match(/"browser_native_hd_url":"(.*?)"/) ||
                html.match(/"playable_url_quality_hd":"(.*?)"/) ||
                html.match(/hd_src\s*:\s*"([^"]*)"/);

            if (sdMatch && sdMatch[1]) {
                resolve({
                    url: videoUrl,
                    sd: parseString(sdMatch[1]),
                    hd: hdMatch ? parseString(hdMatch[1]) : "",
                    title: html.match(/<title>(.*?)<\/title>/)?.[1] || "Facebook Video",
                    thumbnail: ""
                });
            } else {
                reject("Scraping failed: Video private or incompatible.");
            }
        }).catch(err => reject(`All methods failed: ${err.message}`));
    });
}


async function StartLovingTok(tiktokUrl) {
    return new Promise(async (resolve, reject) => {
        try {
            if (!tiktokUrl || !tiktokUrl.includes("tiktok.com")) {
                return reject("Invalid TikTok URL");
            }

            const response = await axios.post("https://www.tikwm.com/api/", qs.stringify({
                url: tiktokUrl,
                web: 1
            }), {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
                }
            });

            const data = response.data.data;
            if (!data) return reject("Failed to fetch TikTok data.");
            const base = "https://www.tikwm.com";

            resolve({
                status: "success",
                platform: "TikTok",
                title: data.title || "TikTok Video",
                video_url: base + (data.hdplay || data.play),
                music: base + data.music,
                author: {
                    username: data.author.unique_id,
                    nickname: data.author.nickname,
                    avatar: base + data.author.avatar
                },
                statistics: {
                    views: data.play_count,
                    likes: data.digg_count,
                    comments: data.comment_count,
                    shares: data.share_count
                },
                dev: "SABIR7718"
            });
        } catch (err) {
            reject(`TikTok Error: ${err.message}`);
        }
    });
}

async function StartLovingTube(videoUrl) {
    return new Promise(async (resolve, reject) => {
        try {
            if (videoUrl.includes('/shorts/')) {
                videoUrl = videoUrl.replace('/shorts/', '/watch?v=');
            }

            try {
                const apiUrl = `https://newapi-rypa.onrender.com/api/ytmp4?url=${encodeURIComponent(videoUrl)}`;
                const res = await axios.get(apiUrl);

                if (res.data && res.data.status === true) {
                    const downloadData = res.data.download?.video;

                    const videoDownloadUrl = downloadData?.["720p"]?.url ||
                        downloadData?.["1080p"]?.url ||
                        downloadData?.["360p"]?.url;

                    if (videoDownloadUrl) {
                        return resolve({
                            status: "success",
                            platform: "YouTube",
                            title: res.data.metadata?.title || "YouTube Video",
                            video_url: videoDownloadUrl,
                            dev: "SABIR7718"
                        });
                    }
                }
            } catch (err) {}

            try {
                const cobaltRes = await axios.post("https://api.cobalt.tools/api/json", {
                    url: videoUrl,
                    vQuality: "720"
                }, {
                    headers: {
                        'Accept': 'application/json',
                        'Content-Type': 'application/json',
                        'Origin': 'https://cobalt.tools',
                        'Referer': 'https://cobalt.tools/',
                        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
                    }
                });

                if (cobaltRes.data && cobaltRes.data.url) {
                    return resolve({
                        status: "success",
                        platform: "YouTube (Cobalt)",
                        title: "YouTube Video",
                        video_url: cobaltRes.data.url,
                        dev: "SABIR7718"
                    });
                }
            } catch (cobaltErr) {}

            try {
                const fallbackRes = await axios.get(`https://api.siputzx.my.id/api/d/ytmp4?url=${encodeURIComponent(videoUrl)}`);
                if (fallbackRes.data && fallbackRes.data.data && fallbackRes.data.data.dl) {
                    return resolve({
                        status: "success",
                        platform: "YouTube (Siputzx)",
                        title: fallbackRes.data.data.title || "YouTube Video",
                        video_url: fallbackRes.data.data.dl,
                        dev: "SABIR7718"
                    });
                }
            } catch (fErr) {}

            reject(new Error("Failed to fetch download link from all providers."));

        } catch (err) {
            reject(err);
        }
    });
}


async function check_IS_S7_LoVe_SY(url) {
    let split_url = url.split("/");
    if (split_url.includes("share")) {
        let res = await axios.get(url);
        return res.request.path;
    }
    return url;
}

function formatPostInfo(S7_LoVe_SY) {
    try {
        let mediaCapt = S7_LoVe_SY.edge_media_to_caption.edges;
        const capt = (mediaCapt.length === 0) ? "" : mediaCapt[0].node.text;
        return {
            owner_username: S7_LoVe_SY.owner.username,
            owner_fullname: S7_LoVe_SY.owner.full_name,
            is_verified: S7_LoVe_SY.owner.is_verified,
            is_private: S7_LoVe_SY.owner.is_private,
            likes: S7_LoVe_SY.edge_media_preview_like.count,
            is_ad: S7_LoVe_SY.is_ad,
            caption: capt
        };
    } catch (err) {
        throw new Error(`Failed to format post info: ${err.message}`);
    }
}

function formatSYLoveDetails(mediaData) {
    try {
        if (!mediaData) {
            throw new Error("mediaData is undefined");
        }

        if (mediaData.is_video !== undefined) {
            if (mediaData.is_video) {
                return {
                    type: "video",
                    dimensions: mediaData.dimensions || null,
                    video_view_count: mediaData.video_view_count || 0,
                    url: mediaData.video_url || null,
                    thumbnail: mediaData.display_url || null
                };
            } else {
                return {
                    type: "image",
                    dimensions: mediaData.dimensions || null,
                    url: mediaData.display_url || null
                };
            }
        }

        return {
            type: "unknown",
            raw: mediaData
        };

    } catch (err) {
        throw new Error(`Failed to format media details: ${err.message}`);
    }
}

function getShortcode(url) {
    try {
        let split_url = url.split("/");
        let post_tags = ["p", "reel", "tv", "reels"];
        let index_shortcode = split_url.findIndex(item => post_tags.includes(item)) + 1;
        let shortcode = split_url[index_shortcode];
        return shortcode;
    } catch (err) {
        throw new Error(`Failed to obtain shortcode: ${err.message}`);
    }
}
async function getCSRF_SYLoVe() {
    try {
        let LOVE = {
            method: 'GET',
            url: 'https://www.instagram.com/',
        };
        const SYLoVe = await new Promise((resolve, reject) => {
            axios.request(LOVE).then((response) => {
                if (!response.headers['set-cookie']) {
                    reject(new Error('CSRF not found in response headers.'));
                } else {
                    const csrfCookie = response.headers['set-cookie'][0];
                    const csrfSYLoVe = csrfCookie.split(";")[0].replace("csrftoken=", '');
                    resolve(csrfSYLoVe);
                }
            }).catch((err) => {
                reject(err);
            });
        });
        return SYLoVe;
    } catch (err) {}
}

function isLove(S7_LoVe_SY) {
    try {
        return S7_LoVe_SY["__typename"] == "XDTGraphSidecar";
    } catch (err) {}
}

async function downloadTemporaryVideo(videoUrl) {
    return new Promise(async (resolve, reject) => {
        try {
            const fs = require('fs');
            const path = require('path');
            const fileName = `yt_video_${Date.now()}.mp4`;
            const outputPath = path.join(__dirname, 'public/audio', fileName);

            const response = await axios({
                url: videoUrl,
                method: 'GET',
                responseType: 'stream',
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
                    'Accept': '*/*',
                    'Accept-Language': 'en-US,en;q=0.9',
                    'Referer': 'https://www.youtube.com/'
                },
                timeout: 60000
            });

            const writer = fs.createWriteStream(outputPath);
            response.data.pipe(writer);

            writer.on('finish', () => {
                setTimeout(() => {
                    fs.unlink(outputPath, (err) => {
                        if (err) {
                            log('error', 'VIDEO_CLEANER', `Delete failed: ${err.message}`);
                        } else {
                            log('info', 'VIDEO_CLEANER', `Deleted temp video file: ${fileName}`);
                        }
                    });
                }, 5 * 60 * 1000);

                resolve(fileName);
            });

            writer.on('error', (err) => reject(err));
        } catch (err) {
            reject(err);
        }
    });
}

async function instagramRequest(shortcode, retries, delay) {
    var _a;
    try {
        const Love_URL_SYxS7 = "https://www.instagram.com/graphql/query";
        const InstalLoveId_SYxS7 = "9510064595728286";
        let dataBody = qs.stringify({
            'variables': JSON.stringify({
                'shortcode': shortcode,
                'fetch_tagged_user_count': null,
                'hoisted_comment_id': null,
                'hoisted_reply_id': null
            }),
            'doc_id': InstalLoveId_SYxS7
        });
        const SYLoVe = await getCSRF_SYLoVe();
        let LOVE = {
            method: 'post',
            maxBodyLength: Infinity,
            url: Love_URL_SYxS7,
            headers: {
                'X-CSRFToken': SYLoVe,
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
                'Accept': '*/*',
                'Accept-Language': 'en-US,en;q=0.9',
                'Content-Type': 'application/x-www-form-urlencoded',
                'Origin': 'https://www.instagram.com',
                'Referer': 'https://www.instagram.com/',
            },
            data: dataBody
        };
        const {
            data
        } = await axios.request(LOVE);
        if (!((_a = data.data) === null || _a === void 0 ? void 0 : _a.xdt_shortcode_media))
            throw new Error("Only posts/reels supported, check if your link is valid.");
        return data.data.xdt_shortcode_media;
    } catch (err) {
        const errorCodes = [429, 403];
        if (err.response && errorCodes.includes(err.response.status) && retries > 0) {
            const retryAfter = err.response.headers['retry-after'];
            const waitTime = retryAfter ? parseInt(retryAfter) * 1000 : delay;
            await new Promise(res => setTimeout(res, waitTime));
            return instagramRequest(shortcode, retries - 1, delay * 2);
        }
    }
}

async function StartLovingXNXX(videoUrl) {

    return new Promise(async (resolve, reject) => {

        try {

            if (
                !videoUrl.includes("xnxx.com") &&
                !videoUrl.includes("xnxx.health")
            ) {
                return reject("Invalid XNXX/XVideos URL");
            }

            const {
                data
            } = await axios.get(videoUrl, {
                timeout: 30000,
                headers: {
                    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
                    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
                    "Accept-Language": "en-US,en;q=0.9",
                    "Referer": "https://www.google.com/"
                }
            });

            const title =
                data.match(/<title>(.*?)<\/title>/i)?.[1]
                ?.replace("- XNXX.COM", "")
                ?.trim() || "XNXX Video";

            const thumb =
                data.match(/setThumbUrl\('(.*?)'\)/)?.[1]
                ?.replace(/\\u002F/g, "/")
                ?.replace(/\\/g, "");

            const low =
                data.match(/setVideoUrlLow\('(.*?)'\)/)?.[1]
                ?.replace(/\\u002F/g, "/")
                ?.replace(/\\/g, "");

            const high =
                data.match(/setVideoUrlHigh\('(.*?)'\)/)?.[1]
                ?.replace(/\\u002F/g, "/")
                ?.replace(/\\/g, "");

            const hls =
                data.match(/setVideoHLS\('(.*?)'\)/)?.[1]
                ?.replace(/\\u002F/g, "/")
                ?.replace(/\\/g, "");

            const duration =
                data.match(/"duration":"(.*?)"/)?.[1] || null;

            if (!high && !low && !hls) {
                return reject("Video not found");
            }

            resolve({
                status: "success",
                platform: "XNXX",
                title,
                thumbnail: thumb,
                duration,
                video_url: high || low || hls,
                quality: {
                    low,
                    high,
                    hls
                },
                dev: "SABIR7718"
            });

        } catch (err) {

            reject(`XNXX Error: ${err.message}`);

        }

    });

}

async function mp4ToMp3(videoUrl) {
    return new Promise(async (resolve, reject) => {
        try {
            const ffmpeg = require('fluent-ffmpeg');
            const ffmpegPath = require('ffmpeg-static');
            const fs = require('fs');
            const path = require('path');
            const fileName = `audio_${Date.now()}.mp3`;
            const outputPath = path.join(__dirname, 'public/audio', fileName);

            const response = await axios({
                url: videoUrl,
                method: 'GET',
                responseType: 'stream'
            });

            ffmpeg(response.data)
                .audioCodec('libmp3lame')
                .audioBitrate(128)
                .format('mp3')
                .save(outputPath)
                .on('end', () => {

                    setTimeout(() => {
                        fs.unlink(outputPath, (err) => {
                            if (err) {
                                log('error', 'AUDIO_CLEANER', `Delete failed: ${err.message}`);
                            } else {
                                log('info', 'AUDIO_CLEANER', `Deleted file: ${fileName}`);
                            }
                        });
                    }, 2 * 60 * 1000);

                    resolve(fileName);
                })
                .on('error', (err) => {
                    reject(err);
                });

        } catch (err) {
            reject(err);
        }
    });
}

async function StartLovingPin(pinterestUrl, req) {
    try {
        const api = `https://rabbitapi.nett.to/api/pinterest?url=${encodeURIComponent(pinterestUrl)}`;
        const response = await axios.get(api, {
            timeout: 30000,
            headers: {
                "User-Agent": "Mozilla/5.0"
            }
        });
        const resData = response.data;

        let videoUrl = null;

        if (resData && resData.status === true && resData.url) {
            videoUrl = resData.url;
        } else {
            throw new Error("Primary Pinterest API failed");
        }

        const fileName = await mp4ToMp3(videoUrl);
        return {
            status: "success",
            platform: "Pinterest Audio",
            audio_url: `${req.protocol}://${req.get('host')}/audio/${fileName}`
        };

    } catch (err) {
        log('error', 'PINTEREST_API_FAIL', err.message);

        try {
            const fallbackApi = `https://api.siputzx.my.id/api/d/pinterest?url=${encodeURIComponent(pinterestUrl)}`;
            const fallbackRes = await axios.get(fallbackApi);
            if (fallbackRes.data && fallbackRes.data.data && fallbackRes.data.data.dl) {
                const videoUrl = fallbackRes.data.data.dl;
                const fileName = await mp4ToMp3(videoUrl);
                return {
                    status: "success",
                    platform: "Pinterest Audio (Fallback)",
                    audio_url: `${req.protocol}://${req.get('host')}/audio/${fileName}`
                };
            }
        } catch (fErr) {
            log('error', 'PINTEREST_FALLBACK_FAIL', fErr.message);
        }
        throw new Error("Failed to fetch Pinterest link from all providers.");
    }
}

async function StartLovingXHamster(videoUrl, req) {

    return new Promise(async (resolve, reject) => {

        try {

            if (!videoUrl.includes("xhamster.com")) {
                return reject("Invalid XHamster URL");
            }

            const response = await axios.get(videoUrl, {
                timeout: 30000,
                headers: {
                    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
                    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
                    "Accept-Language": "en-US,en;q=0.9",
                    "Referer": "https://www.google.com/"
                }
            });

            const data = response.data;

            const title =
                data.match(/<title>(.*?)<\/title>/i)?.[1]
                ?.replace(/\s-\s*xHamster.*/i, "")
                ?.trim() || "XHamster Video";

            const thumbnail =
                data.match(/"thumbnailUrl":"(.*?)"/)?.[1]
                ?.replace(/\\\//g, "/");

            const mp4Matches = [
                ...data.matchAll(/https:[^"]+\.mp4(?!\.m3u8)[^"]*/g)
            ];

            const hlsMatches = [
                ...data.matchAll(/https:[^"]+\.m3u8[^"]*/g)
            ];

            const mp4Regex =
                /https?:\/\/[^"'\\\s]+\.mp4[^"'\\\s]*/g;

            const rawMp4s = data.match(mp4Regex) || [];

            const cleanMp4s = rawMp4s
                .map(v =>
                    v
                    .replace(/\\u002F/g, "/")
                    .replace(/\\/g, "")
                )
                .filter(v =>
                    !v.includes(".m3u8") &&
                    !v.includes("/thumb-") &&
                    !v.includes(".t.av1.mp4") &&
                    !v.includes("sprite") &&
                    !v.includes("thumb") &&
                    !v.includes("preview")
                );

            const mp4 =
                cleanMp4s.find(v =>
                    v.includes("1080")
                ) ||
                cleanMp4s.find(v =>
                    v.includes("720")
                ) ||
                cleanMp4s.find(v =>
                    v.includes("480")
                ) ||
                cleanMp4s[0] ||
                null;

            const hls =
                hlsMatches?.[0]?.[0]
                ?.replace(/\\u002F/g, "/")
                ?.replace(/\\/g, "");

            const duration =
                data.match(/"duration":"(.*?)"/)?.[1] || null;

            if (!mp4 && !hls) {
                return reject("No video stream found");
            }

            resolve({
                status: "success",
                platform: "XHamster",
                video_url: `${req.protocol}://${req.get('host')}/proxyxhamster?url=${encodeURIComponent(mp4 || hls)}`,
                title,
                thumbnail,
                duration,
                dev: "SABIR7718"
            });

        } catch (err) {

            console.log(err);

            reject(
                err?.response?.data ||
                err?.message ||
                "Unknown XHamster Error"
            );

        }

    });

}

const {
    execFile
} = require('child_process');

function getRedirectUrl(url) {
    return new Promise((resolve) => {
        execFile(
            'curl',
            ['-sI', url],
            (err, stdout) => {
                if (err) return resolve(url);

                const match = stdout.match(
                    /^location:\s*(.+)$/im
                );

                resolve(
                    match?.[1]?.trim() || url
                );
            }
        );
    });
}

function SYxS7(S7_LoVe_SY) {
    try {
        let url_list = [],
            media_details = [];
        const IS_LOVE = isLove(S7_LoVe_SY);
        if (IS_LOVE) {
            S7_LoVe_SY.edge_sidecar_to_children.edges.forEach((media) => {
                if (!media?.node) return;
                media_details.push(formatSYLoveDetails(media.node));
                if (media.node.is_video) {
                    url_list.push(media.node.video_url);
                } else {
                    url_list.push(media.node.display_url);
                }
            });
        } else {
            media_details.push(formatSYLoveDetails(S7_LoVe_SY));
            if (S7_LoVe_SY.is_video) {
                url_list.push(S7_LoVe_SY.video_url);
            } else {
                url_list.push(S7_LoVe_SY.display_url);
            }
        }
        return {
            results_number: url_list.length,
            url_list,
            post_info: formatPostInfo(S7_LoVe_SY),
            media_details
        };
    } catch (err) {
        throw new Error(`Failed to create output data: ${err.message}`);
    }
}


const SABIR7718 = express();
const PORT = 3000;

SABIR7718.use(cors());
SABIR7718.use(express.json());

const SABIR_LOvS_SY = StartLovingInsta;
const Do_You_Love_S7 = StartLovingFace;

async function getReel(url) {
    try {
        const res = await axios.get(url, {
            headers: {
                "User-Agent": "Mozilla/5.0 (Linux; Android 10)",
                "Accept": "text/html",
                "Cookie": config.instaCookie
            }
        });

        const html = res.data;

        if (html.includes("login")) {
            throw new Error("Blocked (login page)");
        }

        const jsonMatch = html.match(/window\._sharedData = (.*?);<\/script>/);

        if (!jsonMatch) {
            throw new Error("Shared data not found");
        }

        const json = JSON.parse(jsonMatch[1]);

        const media =
            json?.entry_data?.PostPage?.[0]?.graphql?.shortcode_media;

        if (!media) {
            throw new Error("Media not found in JSON");
        }

        if (!media.video_url) {
            throw new Error("No video in this post");
        }

        return {
            status: true,
            url: media.video_url
        };

    } catch (err) {
        throw new Error("Final Android method failed: " + err.message);
    }
}

SABIR7718.get('/sylove', async (req, res) => {
    const targetUrl = req.query.url;

    if (!targetUrl) {
        return res.status(400).json({
            status: "error",
            message: "URL is required"
        });
    }

    try {
        // --- INSTAGRAM ---
        if (targetUrl.includes('instagram.com') || targetUrl.includes('instagr.am')) {
            log('info', 'API', `INSTAGRAM_REQ-${targetUrl}`);
            const SY_LoVe = await SABIR_LOvS_SY(targetUrl);
            return res.json({
                status: "success",
                platform: "Instagram",
                results: SY_LoVe.results_number,
                video_url: SY_LoVe.url_list,
                post_info: SY_LoVe.post_info,
                dev: "SABIR7718"
            });
        }

        // --- FACEBOOK ---
        else if (targetUrl.includes('facebook.com') || targetUrl.includes('fb.watch') || targetUrl.includes('fb.com')) {
            log('info', 'API', `FACEBOOK_REQ-${targetUrl}`);
            const S7_LoVe_SY = await Do_You_Love_S7(targetUrl);
            return res.json({
                status: "success",
                platform: "Facebook",
                video_url: S7_LoVe_SY.hd || S7_LoVe_SY.sd,
                title: S7_LoVe_SY.title,
                dev: "SABIR7718"
            });
        }

        // --- TIKTOK ---
        else if (targetUrl.includes('tiktok.com')) {
            log('info', 'API', `TIKTOK_REQ-${targetUrl}`);
            const Tok_Data = await StartLovingTok(targetUrl);
            return res.json(Tok_Data);
        }

        // --- YOUTUBE ---
        else if (targetUrl.includes('youtube.com') || targetUrl.includes('youtu.be')) {
            log('info', 'API', `YOUTUBE_REQ-${targetUrl}`);

            try {
                const Tube_Data = await StartLovingTube(targetUrl);

                if (Tube_Data && Tube_Data.video_url) {
                    log('info', 'API', `Downloading YouTube video to local storage...`);

                    const localFileName = await downloadTemporaryVideo(Tube_Data.video_url);

                    const temporaryVideoUrl = `${req.protocol}://${req.get('host')}/audio/${localFileName}`;

                    return res.json({
                        status: "success",
                        platform: "YouTube (Temporary Local Link)",
                        title: Tube_Data.title || "YouTube Video",
                        video_url: temporaryVideoUrl,
                        expires_in: "5 minutes",
                        dev: "SABIR7718"
                    });
                } else {
                    throw new Error("No video URL found from providers.");
                }
            } catch (err) {
                log('error', 'API', `YouTube Primary & local download failed: ${err.message}`);
                throw new Error(err.message);
            }
        }


        // --- PINTEREST ---
        else if (targetUrl.includes('pinterest.com') || targetUrl.includes('pin.it')) {
            log('info', 'API', `PINTEREST_REQ-${targetUrl}`);

            try {
                const api = `https://rabbitapi.nett.to/api/pinterest?url=${encodeURIComponent(targetUrl)}`;

                const response = await axios.get(api, {
                    timeout: 30000,
                    headers: {
                        "User-Agent": "Mozilla/5.0"
                    }
                });

                const resData = response.data;

                if (resData && resData.status === true && resData.url) {

                    const isVideo = resData.url.includes('.mp4');

                    return res.json({
                        status: "success",
                        platform: "Pinterest",
                        type: isVideo ? "video" : "image",
                        media_url: resData.url,
                        title: resData.title || "",
                        thumbnail: resData.thumbnail || "",
                        dev: "NOO"
                    });
                }

                throw new Error("Pinterest API returned invalid response structure");

            } catch (err) {
                log('error', 'PINTEREST_API_FAIL', err.message);
                return res.json({
                    status: "failed",
                    platform: "Pinterest",
                    message: err.message
                });
            }
        }

        // --- XNXX / XVIDEOS ---
        else if (
            targetUrl.includes('xnxx.com') ||
            targetUrl.includes('xnxx.health')
        ) {

            log('info', 'API', `XNXX_REQ-${targetUrl}`);

            const data = await StartLovingXNXX(targetUrl);

            return res.json(data);

        }

        // --- XHAMSTER ---
        else if (targetUrl.includes('xhamster.com')) {

            log('info', 'API', `XHAMSTER_REQ-${targetUrl}`);

            const data = await StartLovingXHamster(targetUrl, req);

            return res.json(data);

        }

        res.status(404).json({
            status: "fail",
            message: "Platform not supported"
        });

    } catch (err) {
        log('error', 'API', `${err.message}`);
        res.status(500).json({
            status: "error",
            message: err.message
        });
    }
});

SABIR7718.get('/audiosyhate', async (req, res) => {
    const targetUrl = req.query.url;

    if (!targetUrl) {
        return res.status(400).json({
            status: "error",
            message: "URL is required"
        });
    }

    try {
        let videoUrl = null;

        // --- INSTAGRAM ---
        if (targetUrl.includes('instagram.com') || targetUrl.includes('instagr.am')) {
            log('info', 'API', `INSTAGRAM_AUDIO-${targetUrl}`);
            const SY_LoVe = await SABIR_LOvS_SY(targetUrl);
            videoUrl = SY_LoVe.url_list[0];
        }

        // --- FACEBOOK ---
        else if (targetUrl.includes('facebook.com') || targetUrl.includes('fb.watch') || targetUrl.includes('fb.com')) {
            log('info', 'API', `FACEBOOK_AUDIO-${targetUrl}`);
            const data = await Do_You_Love_S7(targetUrl);
            videoUrl = data.hd || data.sd;
        }

        // --- TIKTOK ---
        else if (targetUrl.includes('tiktok.com')) {
            log('info', 'API', `TIKTOK_AUDIO-${targetUrl}`);
            const data = await StartLovingTok(targetUrl);
            videoUrl = data.video_url;
        }

        // --- PINTEREST ---
        else if (targetUrl.includes('pin.it') || targetUrl.includes('pinterest.com')) {
            log('info', 'API', `PINTEREST_AUDIO-${targetUrl}`);
            try {
                const pinAudioData = await StartLovingPin(targetUrl, req);
                return res.json(pinAudioData);
            } catch (err) {
                log('error', 'API', `Pinterest processing failed: ${err.message}`);
                throw new Error(err.message);
            }
        }

        // --- YOUTUBE (API + FALLBACK) ---
        else if (targetUrl.includes('youtube.com') || targetUrl.includes('youtu.be')) {
    log('info', 'API', `YOUTUBE_AUDIO-${targetUrl}`);

    const videoId = targetUrl.match(
        /(?:youtu\.be\/|youtube\.com\/(?:watch\?.*v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/
    )?.[1];

    if (!videoId) {
        return res.status(400).json({
            status: "error",
            message: "Invalid YouTube URL",
            dev: "SABIR7718"
        });
    }

    // 1. Try VPS API
    
try {
    const apiUrl = `http://i.sabir7718.com:1495/get-redirect-link/${encodeURIComponent(videoId)}`;

    const response = await axios.get(apiUrl, {
        timeout: 25000,
        responseType: 'text',
        validateStatus: status => status === 200
    });

    const audioUrl = response.data.trim();

    if (!audioUrl.startsWith('http')) {
        throw new Error('Invalid audio URL received from VPS API');
    }

    return res.json({
        status: "success",
        platform: "YouTube",
        audio_url: audioUrl,
        format: "m4a",
        dev: "SABIR7718"
    });

} catch (e) {
    log('error', 'VPS_API_FAIL', e.message);
}

    // 2. Try RabbitAPI
    try {
        const apiUrl = "https://rabbitapi.zone.id/api/song?url=" + encodeURIComponent(targetUrl);

        const { data } = await axios.get(apiUrl, {
            timeout: 30000
        });

        if (data?.success && data?.result?.audio) {
            const finalUrl = await getRedirectUrl(data.result.audio);

            return res.json({
                status: "success",
                platform: "YouTube",
                title: data.result.title,
                audio_url: finalUrl,
                dev: "SABIR7718"
            });
        }

        throw new Error("RabbitAPI returned no audio");

    } catch (e) {
        log('error', 'RABBIT_API_FAIL', e.message);
    }

    // 3. Final fallback
    try {
        const fallback = await StartLovingTube(targetUrl);

        const finalUrl = fallback.video_url || fallback.audio_url;

        if (!finalUrl) throw new Error("No audio URL returned");

        return res.json({
            status: "success",
            platform: "YouTube",
            audio_url: finalUrl,
            dev: "SABIR7718"
        });

    } catch (e) {
        log('error', 'YOUTUBE_FALLBACK_FAIL', e.message);

        return res.status(500).json({
            status: "error",
            platform: "YouTube",
            message: "All YouTube APIs failed",
            dev: "SABIR7718"
        });
    }
}

        if (!videoUrl) {
            return res.status(400).json({
                status: "error",
                message: "Unsupported or invalid URL"
            });
        }

        const fileName = await mp4ToMp3(videoUrl);

        const audioUrl = `${req.protocol}://${req.get('host')}/audio/${fileName}`;

        return res.json({
            status: "success",
            platform: "Audio",
            audio_url: audioUrl,
            dev: "SABIR7718"
        });

    } catch (err) {
        log('error', 'API', err.message);
        res.status(500).json({
            status: "error",
            message: err.message
        });
    }
});

SABIR7718.get('/proxyxhamster', async (req, res) => {

    try {

        const target = req.query.url;

        if (!target) {
            return res.status(400).send("Missing url");
        }

        const response = await axios({
            method: "GET",
            url: target,
            responseType: "stream",
            headers: {
                "User-Agent": "Mozilla/5.0",
                "Referer": "https://xhamster.com/"
            }
        });

        res.setHeader(
            "Content-Type",
            response.headers["content-type"] || "video/mp4"
        );

        res.setHeader(
            "Access-Control-Allow-Origin",
            "*"
        );

        response.data.pipe(res);

    } catch (err) {

        console.log(err?.message);

        res.status(500).json({
            status: "error",
            message: err?.message || "Proxy failed"
        });

    }

});

SABIR7718.use('/audio', express.static(require('path').join(__dirname, 'public/audio')));

SABIR7718.listen(PORT, () => {
    log('success', 'SERVER', `START ON PORT ${PORT}`);
});
