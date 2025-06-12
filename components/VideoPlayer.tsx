import React from 'react'
import {createIframeLink} from "@/lib/utils";

const VideoPlayer = ({videoId} : VideoPlayerProps) => (
    <div className={'video-player'}>
        <iframe
            src={createIframeLink(videoId)}
            loading="lazy"
            title="video"
            style={{border : 0 , zIndex : 50}}
            allowFullScreen
            allow={"accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"}
        />
    </div>
)
export default VideoPlayer
