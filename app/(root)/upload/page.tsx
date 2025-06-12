"use client";

import FormField from "@/components/FormField";
import FileInput from "@/components/FileInput";
import {ChangeEvent, useEffect, useState} from "react";
import {MAX_THUMBNAIL_SIZE, MAX_VIDEO_SIZE} from "@/constants";
import {useFileInput} from "@/hooks/useFileInput";
import {getVideoUploadUrl , getThumbnailUploadUrl , saveVideoDetails} from "@/lib/actions";
import {useRouter} from "next/navigation"

const uploadFileToBunny = async (file: File, uploadUrl: string, accessKey: string): Promise<void> => {
    const response = await fetch(uploadUrl, {
        method: "PUT",
        headers: {
            'Content-Type': file.type,
            AccessKey: accessKey
        },
        body: file
    });
    if (!response.ok) throw new Error('Upload Failed');
}

const page = () => {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [videoDuration , setVideoDuration] = useState(0);

    const [formData, setFormData] = useState<{
        title : string,
        description : string,
        visibility : Visibility
    }>({
        title : "",
        description : "",
        visibility : "public",
    });

    const video = useFileInput(MAX_VIDEO_SIZE);
    const thumbnail = useFileInput(MAX_THUMBNAIL_SIZE);

    useEffect(() => {
        if(video.duration !== null || 0) {
            setVideoDuration(video.duration!);
        }
    }, [video.duration]);

    useEffect(() => {
        const checkForRecordedVideo = async () => {
            try {
                const stored = sessionStorage.getItem("recordedVideo");
                if (!stored) return;

                const { url, name, type, duration } = JSON.parse(stored);
                const blob = await fetch(url).then((res) => res.blob());
                const file = new File([blob], name, { type, lastModified: Date.now() });

                if (video.inputRef.current) {
                    const dataTransfer = new DataTransfer();
                    dataTransfer.items.add(file);
                    video.inputRef.current.files = dataTransfer.files;

                    const event = new Event("change", { bubbles: true });
                    video.inputRef.current.dispatchEvent(event);

                    video.handleFileChange({
                        target: { files: dataTransfer.files },
                    } as ChangeEvent<HTMLInputElement>);
                }

                if (duration) setVideoDuration(duration);

                sessionStorage.removeItem("recordedVideo");
                URL.revokeObjectURL(url);
            } catch (err) {
                console.error("Error loading recorded video:", err);
            }
        };

        checkForRecordedVideo();
    }, [video]);

    const [error, setError] = useState<string | null>('');

    const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.name] : e.target.value
        });
    };

    const handleSubmit = async (e: ChangeEvent<HTMLFormElement>) => {
        e.preventDefault();

        setIsSubmitting(true);

        try {
            if(!video.file || !thumbnail.file) {
                throw new Error("Please upload both video and thumbnail");
            }

            if(!formData.title || !formData.description) {
                throw new Error("Please fill in all fields");
            }

            // get a upload url
            const {
                videoId,
                uploadUrl : videoUploadUrl,
                accessKey : videoAccessKey,
            } = await getVideoUploadUrl()

            if(!videoUploadUrl || !videoAccessKey) {
                throw new Error("Please upload both video and thumbnail");
            }

            // 1 . Upload video to bunny
            await uploadFileToBunny(
                video.file,
                videoUploadUrl,
                videoAccessKey
            );


            const {
                uploadUrl: thumbnailUploadUrl,
                accessKey: thumbnailAccessKey,
                cdnUrl: thumbnailCdnUrl,
            } = await getThumbnailUploadUrl(videoId as string);


            if(!thumbnailUploadUrl || !thumbnailCdnUrl || !thumbnailAccessKey) {
                throw new Error("Failed to thumbnail upload credentials");
            }

            await uploadFileToBunny(
                thumbnail.file,
                thumbnailUploadUrl,
                thumbnailAccessKey
            )

            await saveVideoDetails({
                videoId: videoId as string,
                thumbnailUrl : thumbnailCdnUrl,
                ...formData,
                duration : videoDuration,
            })

            router.push(`/`);
        }catch (e : any) {
            setError(e?.message);
            console.error(e);
        }finally {
            setIsSubmitting(false);
        }
    }
    return (
        <div className={'wrapper-md upload-page'}>

            <h1>Upload a video</h1>

            {error && <p className={'error-field0'}>{error}</p>}

            <form onSubmit={handleSubmit} className={'rounded-20 shadow-10 gap-6 w-full flex flex-col px-5 py-7.5'}>
                <FormField
                    id={"title"}
                    label={'Title'}
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder={"Enter clear and concise title for your video"}
                />

                <FormField
                    id={"description"}
                    label={'Description'}
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder={"Describe your video in detail"}
                    as={"textarea"}
                />




                <FileInput
                    id={"video"}
                    label={"Video"}
                    accept={"video/*"}
                    file={video.file}
                    previewUrl={video.previewUrl}
                    inputRef={video.inputRef}
                    onChange={video.handleFileChange}
                    onReset={video.resetFile}
                    type={"video"}
                />


                <FileInput
                    id={"thumbnail"}
                    label={"Thumbnail"}
                    accept={"image/*"}
                    file={thumbnail.file}
                    previewUrl={thumbnail.previewUrl}
                    inputRef={thumbnail.inputRef}
                    onChange={thumbnail.handleFileChange}
                    onReset={thumbnail.resetFile}
                    type={"image"}
                />


                <FormField
                    id={"visibility"}
                    label={'Visibility'}
                    value={formData.visibility}
                    onChange={handleInputChange}
                    as={"select"}
                    options={[
                        {value: "public", label: "Public"},
                        {value: "private", label: "Private"},
                    ]}
                />

                <button  type={"submit"} disabled={isSubmitting} className={'submit-button'}>
                    {isSubmitting ? "Uploading..." : "Upload"}
                </button>

            </form>
        </div>
    )
}
export default page;