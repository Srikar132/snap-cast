"use client";

import React from 'react'
import Image from "next/image";
import {ICONS} from "@/constants";
import {useState , useRef
} from "react";
import {useScreenRecording} from "@/hooks/useScreenRecording";
import {useRouter} from "next/navigation";
const RecordScreen = () => {
    const router = useRouter();
    const [isOpen, setIsOpen] = useState(false);
    const videoRef = useRef<HTMLVideoElement>(null);

    const {
        resetRecording,
        startRecording,
        stopRecording,
        isRecording,
        recordedBlob,
        recordedVideoUrl,
        recordingDuration,
    } = useScreenRecording();

    const handleCloseDailog = () => {
        resetRecording();
        setIsOpen(false);
    }

    const handleStartRecording = async () => {
        await startRecording();
    };


    const reordAgain = async () => {
        resetRecording();
        await startRecording();

        if(recordedVideoUrl && videoRef.current) {
            videoRef.current.src = recordedVideoUrl;
        }
    }

    const goToUpload = () => {
        if(!recordedBlob) return;

        const url = URL.createObjectURL(recordedBlob);

        sessionStorage.setItem('recordedVideo', JSON.stringify({
            url,
            name : 'screen-recording.webm',
            duration : recordingDuration || 0,
            type : recordedBlob.type,
            size : recordedBlob.size,
        }));
        router.push('/upload');
        handleCloseDailog()
    }

    return (
        <div className={'record'}>
            <button className={'primary-btn'} onClick={() => setIsOpen(true)}>
                <Image src={ICONS.record} alt={'record'} width={16} height={16} />
                <span>Record a video</span>
            </button>

            {isOpen && (
                <section className={'dialog'}>
                    <div className={'overlay-record'} onClick={handleCloseDailog} />
                        <div className={'dialog-content'}>
                            <figure>
                                <h3>Screen Recording</h3>
                                <button>
                                    <Image src={ICONS.close} alt={"close"} width={16} height={16} />
                                </button>
                            </figure>

                            <section>
                                {isRecording ? (
                                    <article>
                                        <div/>
                                        <span>Recording in Progress</span>
                                    </article>
                                ) : recordedVideoUrl ? (
                                    <video ref={videoRef} controls autoPlay muted src={recordedVideoUrl} />
                                ): (
                                    <p>Click record to start capturing your screen</p>

                                )}
                            </section>

                            <div className={'record-box'}>
                                {!isRecording && !recordedVideoUrl && (
                                    <button onClick={handleStartRecording} className={"record-start"}>
                                        <Image src={ICONS.record} alt={"record"} width={24} height={24} />
                                        Record
                                    </button>
                                )}
                                {isRecording && (
                                    <button onClick={stopRecording} className={"record-stop"}>
                                        <Image src={ICONS.record} alt={"record"} width={24} height={24} />
                                        Stop Recoring
                                    </button>
                                )}
                                {recordedVideoUrl && (
                                    <>
                                        <button onClick={reordAgain} className={"record-again"}>
                                            Reord Again
                                        </button>
                                        <button onClick={goToUpload} className={"record-upload"}>
                                            <Image src={ICONS.upload} alt={"record"} width={24} height={24} />
                                            Continue to upload
                                        </button>

                                    </>
                                )}
                            </div>

                        </div>

                </section>
            )}
        </div>
    )
}
export default RecordScreen
