"use client";

import React from 'react'
import Link from "next/link";
import Image from "next/image";

const VideoCard = ({
  id,
  title,
  thumbnail, userImg, username, views, createdAt, visibility,
    duration,
} : VideoCardProps) => {
    return (
        <Link href={`/video/${id}`} className={'video-card'}>
            <Image src={thumbnail} alt={title} width={200} height={200} className={'thumbnail'}/>
            <article>
                <div>
                    <figure>
                        <Image className={'rounded-full aspect-square'} src={userImg} alt={username} width={36} height={36} />
                        <figcaption>
                            <h3>{title}</h3>
                            <p>{visibility}</p>
                        </figcaption>
                    </figure>
                    <aside>
                        <Image src={'/assets/icons/eye.svg'} alt={'views'} width={16} height={16} />
                        <span>{views}</span>
                    </aside>
                </div>
                <h2>{title} - {" "} {createdAt.toLocaleDateString("en-US" , {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                })}</h2>
            </article>
            <button onClick={() => {}} className={"copy-btn"}>
                <Image src={'/assets/icons/copy.svg'} alt={"copy"}
 width={18} height={18} />
            </button>
            {duration && (
                <span className={'duration'}>{Math.ceil(duration / 60)}min</span>
            )}
        </Link>
    )
}
export default VideoCard
