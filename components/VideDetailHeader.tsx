"use client";

import React, {useEffect} from 'react'
import Image from "next/image";
import {useRouter} from "next/navigation";
import {daysAgo} from "@/lib/utils";

const VideDetailHeader = ({
    title,
    userImg,
    username,
    createdAt,
    videoId,
    ownerId,
    visibility,
    thumbnailUrl,
}: VideoDetailHeaderProps) => {
    const router = useRouter();
    const [copied, setCopied] = React.useState(false);

    const handleCopyLink = () => {
        navigator.clipboard.writeText(`${window.location.origin}/video/${videoId}`);

        setCopied(true);
    };


    useEffect(() => {
        const timeout = setTimeout(() => {
            if(copied) setCopied(false);
        } , 2000);

        return () => {
            clearTimeout(timeout);
        }
    }, [copied]);
    return (
       <header className={"detail-header"}>
           <aside className={'user-info'}>
              <h1>{title}</h1>
              <figure>
                  <button onClick={() => router.push(`/profile/${ownerId}`)}>
                      <Image src={userImg || ""} alt={username!} width={24} height={24} className={'rounded-full aspect-square'}/>
                      <h2>{username || 'Guest'}</h2>
                  </button>
                  <figcaption>
                      <span className={"mt-1"}>|</span>
                      <p>{daysAgo(createdAt)}</p>
                  </figcaption>
              </figure>
           </aside>


           <aside  className={'cta'}>
               <button onClick={handleCopyLink}>
                   <Image src={!copied ? "/assets/icons/link.svg" : "/assets/images/checked.png"} alt={"copy"} width={24} height={24} />
               </button>
           </aside>
       </header>
    )
}
export default VideDetailHeader
