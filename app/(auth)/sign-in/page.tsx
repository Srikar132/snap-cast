"use client";

import React from 'react'
import Link from "next/link";
import Image from "next/image";
import {authClient} from "@/lib/auth-client";

const page = () => {

    const handleSignIn = async () => {
        return await authClient.signIn.social({provider : "google"});
    };


    return (
        <main className={'sign-in'}>
            <aside className={'testimonial'}>
                <Link href={"/"}>
                    <Image src={"/assets/icons/logo.svg"} alt={"logo"} width={32} height={32} />
                    <h1>SnapCast</h1>
                </Link>
                <div className={'description'}>
                    <section>
                        <figure>
                            {Array(5).map((_, index) => (
                                <Image key={index} src={"/assets/icons/star.svg"} alt={"star"} width={20} height={20} />
                            ))}
                        </figure>
                        <p> SnapCast makes screen recording easy. Form quick walkthrough to full presentations, it's fast, smooth, and sharable in seconds </p>

                        <article>
                            <Image src={"/assets/images/jason.png"} alt={"user"} width={48} height={48} className={'rounded-full aaspect-square'} />
                            <div>
                                <h2>Jason Rivera</h2>
                                <p>Product Designer, NovaByte</p>
                            </div>
                        </article>
                    </section>
                </div>

                <p> ©️ SnapCast {(new Date).getFullYear()} </p>
            </aside>

            <aside className={"google-sign-in"}>
                 <section>
                     <Link href={"/"}>
                         <Image src={"/assets/icons/logo.svg"} alt={"logo"} width={40} height={40} />
                         <h1>SnapCast</h1>
                     </Link>
                     <p>Create and share yourvery first <span>SnapCast</span> in no time!</p>
                     <button onClick={handleSignIn}>
                         <Image src={"/assets/icons/google.svg"} alt={"google"} width={24} height={24} />
                         <span>Sign in with Google</span>
                     </button>
                 </section>
            </aside>

            <div className={"overlay"}/>
        </main>
    )
};
export default page;
