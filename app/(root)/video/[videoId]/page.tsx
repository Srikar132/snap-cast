import React from 'react'
import {getVideoById} from "@/lib/actions";
import {notFound} from "next/navigation";
import VideoPlayer from "@/components/VideoPlayer";
import VideoDetailHeader from "@/components/VideDetailHeader";

const Page = async ({params} : ParamsWithSearch) => {
    const videoId = (await params).videoId;

    const { user, video } = await getVideoById(videoId);

    if(!video) {
        return notFound()
    }


    return (
        <div className={'wrapper page'}>
            <VideoDetailHeader
                title={video.title}
                createdAt={video.createdAt}
                userImg={user?.image}
                username={user?.name}
                videoId={video.videoId}
                ownerId={video.userId}
                visibility={video.visibility}
                thumbnailUrl={video.thumbnailUrl}
            />
            <section className={'video-details'}>
                <div className={'content'}>
                    <VideoPlayer videoId={video?.videoId}/>
                </div>
            </section>
        </div>
    )
}
export default Page
