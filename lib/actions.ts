"use server";

import {apiFetch, getEnv, withErrorHandling} from "@/lib/utils";
import {auth} from "@/lib/auth";
import {headers} from "next/headers";
import {BUNNY} from "@/constants";
import {db} from "@/drizzle/db";
import {videos , user} from "@/drizzle/schema";
import {revalidatePath} from "next/cache";
import aj from "@/lib/arcjet";
import {fixedWindow} from "arcjet";
import {request} from "@arcjet/next";
import {and, desc, eq, ilike, or, sql} from "drizzle-orm";
import {doesTitleMatch , getOrderByClause} from "@/lib/utils";

// Constants with full names
const VIDEO_STREAM_BASE_URL = BUNNY.STREAM_BASE_URL;
const THUMBNAIL_STORAGE_BASE_URL = BUNNY.STORAGE_BASE_URL;
const THUMBNAIL_CDN_URL = BUNNY.CDN_URL;
const BUNNY_LIBRARY_ID = getEnv("BUNNY_LIBRARY_ID");
const ACCESS_KEYS = {
    streamAccessKey: getEnv("BUNNY_STREAM_ACCESS_KEY"),
    storageAccessKey: getEnv("BUNNY_STORAGE_ACCESS_KEY"),
};


// helper functions
export const getSessionUserId = async () => {
    const session = await auth.api.getSession({
        headers : await headers()
    });

    if(!session) {
        throw new Error("No session")
    }

    return session?.user?.id;
};

const revalidatePaths = (paths : string[]) => {
    paths.forEach((path) => revalidatePath(path))
};


const validateWithArcjet = async (fingerprint : string) => {
    const rateLimit = aj.withRule(
        fixedWindow(({
            mode : "LIVE",
            window : '1m',
            max : 1,
            characteristics : ['fingerprint']
        }))
    );

    const req = await request();

    const decision = await rateLimit.protect(req , {fingerprint} );

    if(decision.isDenied()) {throw new Error("Rate Limit Execeed")}
 }


// server action

export const getVideoUploadUrl  = withErrorHandling(async () => {
    await getSessionUserId();

    const videoResponse = await apiFetch(
        `${VIDEO_STREAM_BASE_URL}/${BUNNY_LIBRARY_ID}/videos`,
        {
            method: "POST",
            bunnyType: "stream",
            body: { title: "Temp Title", collectionId: "" },
        }
    );

    const uploadUrl = `${VIDEO_STREAM_BASE_URL}/${BUNNY_LIBRARY_ID}/videos/${videoResponse.guid}`;
    return {
        videoId: videoResponse.guid,
        uploadUrl,
        accessKey: ACCESS_KEYS.streamAccessKey,
    };
});

export const getThumbnailUploadUrl = withErrorHandling(
    async (videoId : string) => {
        const timestampedFileName = `${Date.now()}-${videoId}-thumbnail`;
        const uploadUrl = `${THUMBNAIL_STORAGE_BASE_URL}/thumbnails/${timestampedFileName}`;
        const cdnUrl = `${THUMBNAIL_CDN_URL}/thumbnails/${timestampedFileName}`;

        return {
            uploadUrl,
            cdnUrl,
            accessKey: ACCESS_KEYS.storageAccessKey,
        };
    }
);

export const saveVideoDetails = withErrorHandling(
    async (videoDetails: VideoDetails) => {
        const userId = await getSessionUserId();

        await apiFetch(
            `${VIDEO_STREAM_BASE_URL}/${BUNNY_LIBRARY_ID}/videos/${videoDetails.videoId}`,
            {
                method : "POST",
                bunnyType : "stream",
                body : {
                    title : videoDetails.title,
                    description : videoDetails.description,
                }
            }
        );

        await db.insert(videos).values({
            ...videoDetails,
            videoUrl : `${BUNNY.EMBED_URL}/${BUNNY_LIBRARY_ID}/${videoDetails.videoId}`,
            userId,
            createdAt : new Date(),
            updatedAt : new Date()
        });

        revalidatePaths(["/"]);

        return {
            videoId : videoDetails.videoId
        }
    }
);

 const buildVideoWithUserQuery = () =>
     db
         .select({
             video : videos,
             user : {id : user.id , name : user.name , image : user.image}
         })
         .from(videos)
         .leftJoin(user , eq(videos.userId, user.id))

export const getAllVideos = withErrorHandling(async (
    searchQuery : string,
    sortFilter : string,
    pageNumber : number = 1,
    pageSize : number = 8,
) => {
    const userId = await getSessionUserId();

    const canSeeTheVideos = or(
        eq(videos.userId, userId),
        eq(videos.visibility, "public")
    );

    const whereCondition =
        searchQuery ?
            and(canSeeTheVideos, doesTitleMatch(videos, searchQuery))
            : canSeeTheVideos;

    const [{ totalCount }] = await db
        .select({ totalCount: sql<number>`count(*)` })
        .from(videos)
        .where(whereCondition);

    const totalVideos = Number(totalCount) || 0;
    const totalPages = Math.ceil(totalVideos / pageSize);

    const videoRecords = await  buildVideoWithUserQuery()
    .where(whereCondition)
    .orderBy(
        sortFilter
            ? getOrderByClause(sortFilter)
            : sql`${videos.createdAt} DESC`
    )
    .limit(pageSize)
    .offset((pageNumber - 1) * pageSize);

    return {
        videos : videoRecords,
        pagination : {
            totalPages,
            totalVideos,
            currentPage : pageNumber,
            pageSize,
        }
    }
});

export const getVideoById = withErrorHandling(async (videoId: string) => {
    const [videoRecord] = await buildVideoWithUserQuery().where(
        eq(videos.videoId, videoId)
    );
    return videoRecord;
});

export const getAllVideosByUser = withErrorHandling(
    async (
        userIdParameter: string,
        searchQuery: string = "",
        sortFilter?: string
    ) => {
        const currentUserId = await getSessionUserId();
        const isOwner = userIdParameter === currentUserId;

        const [userInfo] = await db
            .select({
                id: user.id,
                name: user.name,
                image: user.image,
                email: user.email,
            })
            .from(user)
            .where(eq(user.id, userIdParameter));
        if (!userInfo) throw new Error("User not found");

        const conditions = [
            eq(videos.userId, userIdParameter),
            !isOwner && eq(videos.visibility, "public"),
            searchQuery.trim() && ilike(videos.title, `%${searchQuery}%`),
        ].filter(Boolean) as any[];

        const userVideos = await buildVideoWithUserQuery()
            .where(and(...conditions))
            .orderBy(
                sortFilter ? getOrderByClause(sortFilter) : desc(videos.createdAt)
            );

        return { user: userInfo, videos: userVideos, count: userVideos.length };
    }
);









