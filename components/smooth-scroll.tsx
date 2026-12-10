"use client";

import { useEffect, useRef } from "react";
import { ReactLenis, type LenisRef, useLenis } from "lenis/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function LenisGsapSync() {
    // Keep ScrollTrigger's scroll coordinates locked to Lenis on every scroll tick.
    useLenis(() => {
        ScrollTrigger.update();
    });
    return null;
}

export default function SmoothScroll({
    children,
}: {
    children: React.ReactNode;
}) {
    const lenisRef = useRef<LenisRef>(null);

    useEffect(() => {
        // Drive Lenis inside GSAP's single rAF ticker instead of two competing rAF loops.
        const update = (time: number) => {
            lenisRef.current?.lenis?.raf(time * 1000);
        };

        gsap.ticker.add(update);
        gsap.ticker.lagSmoothing(0);

        return () => {
            gsap.ticker.remove(update);
        };
    }, []);

    return (
        <ReactLenis
            ref={lenisRef}
            root
            options={{
                autoRaf: false,
                lerp: 0.12,
                smoothWheel: true,
            }}
        >
            <LenisGsapSync />
            {children}
        </ReactLenis>
    );
}
